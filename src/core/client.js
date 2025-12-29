/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                      WHATS USERBOT - CLIENT WRAPPER                       ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * WhatsApp Web.js client with session persistence and auto-reconnection
 */

import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import { config } from './config.js';
import { logger } from './logger.js';
import { EventEmitter } from 'events';
import fs from 'fs';

// Ensure session directory exists
if (!fs.existsSync(config.paths.session)) {
    fs.mkdirSync(config.paths.session, { recursive: true });
}

/**
 * Enhanced WhatsApp Client Wrapper
 */
class WhatsAppClient extends EventEmitter {
    constructor() {
        super();
        this.client = null;
        this.isReady = false;
        this.startTime = null;
        this.messageQueue = [];
        this.isProcessingQueue = false;
        this.lastMessageTime = 0;
    }

    /**
     * Initialize the WhatsApp client
     */
    async initialize() {
        logger.info('Initializing WhatsApp client...');

        this.client = new Client({
            authStrategy: new LocalAuth({
                dataPath: config.paths.session,
            }),
            puppeteer: config.puppeteer,
            webVersionCache: {
                type: 'remote',
                remotePath: 'https://raw.githubusercontent.com/AdiVermaa/webVersionCache/refs/heads/main/webVersionCache.json',
            },
        });

        this._setupEventHandlers();

        try {
            await this.client.initialize();
        } catch (error) {
            logger.error('Failed to initialize client:', error);
            throw error;
        }
    }

    /**
     * Setup all event handlers
     */
    _setupEventHandlers() {
        // QR Code for authentication
        this.client.on('qr', (qr) => {
            logger.info('Scan this QR code with your WhatsApp:');
            console.log('\n');
            qrcode.generate(qr, { small: true });
            console.log('\n');
            logger.info('Waiting for QR code scan...');
            this.emit('qr', qr);
        });

        // Loading screen
        this.client.on('loading_screen', (percent, message) => {
            logger.debug(`Loading: ${percent}% - ${message}`);
            this.emit('loading', { percent, message });
        });

        // Authenticated
        this.client.on('authenticated', () => {
            logger.info('✓ Authenticated successfully!');
            this.emit('authenticated');
        });

        // Authentication failure
        this.client.on('auth_failure', (message) => {
            logger.error('Authentication failed:', message);
            this.emit('auth_failure', message);
        });

        // Ready
        this.client.on('ready', async () => {
            this.isReady = true;
            this.startTime = Date.now();

            const info = this.client.info;
            logger.info('═'.repeat(50));
            logger.info('🚀 WhatsApp Userbot is READY!');
            logger.info(`📱 Logged in as: ${info.pushname} (${info.wid.user})`);
            logger.info(`🔧 Prefix: ${config.prefix}`);
            logger.info(`👑 Owner: ${config.ownerNumber}`);
            logger.info('═'.repeat(50));

            this.emit('ready', info);
        });

        // Disconnected
        this.client.on('disconnected', (reason) => {
            this.isReady = false;
            logger.warn(`Disconnected: ${reason}`);
            this.emit('disconnected', reason);

            // Auto-reconnect after delay
            setTimeout(() => {
                logger.info('Attempting to reconnect...');
                this.initialize().catch(err => {
                    logger.error('Reconnection failed:', err);
                });
            }, 5000);
        });

        // Message received
        this.client.on('message', (message) => {
            this.emit('message', message);
        });

        // Message created (including own messages)
        this.client.on('message_create', (message) => {
            this.emit('message_create', message);
        });

        // State changed
        this.client.on('change_state', (state) => {
            logger.debug(`Connection state: ${state}`);
            this.emit('state_change', state);
        });

        // Remote session saved
        this.client.on('remote_session_saved', () => {
            logger.debug('Session saved');
        });
    }

    /**
     * Send a message with rate limiting
     */
    async sendMessage(chatId, content, options = {}) {
        return new Promise((resolve, reject) => {
            this.messageQueue.push({ chatId, content, options, resolve, reject });
            this._processQueue();
        });
    }

    /**
     * Process message queue with rate limiting
     */
    async _processQueue() {
        if (this.isProcessingQueue || this.messageQueue.length === 0) return;

        this.isProcessingQueue = true;

        while (this.messageQueue.length > 0) {
            const { chatId, content, options, resolve, reject } = this.messageQueue.shift();

            // Calculate delay
            const now = Date.now();
            const elapsed = now - this.lastMessageTime;
            const delay = Math.max(0, config.rateLimitDelay - elapsed);

            if (delay > 0) {
                await this._sleep(delay);
            }

            try {
                const result = await this.client.sendMessage(chatId, content, options);
                this.lastMessageTime = Date.now();
                resolve(result);
            } catch (error) {
                logger.error('Failed to send message:', error);
                reject(error);
            }
        }

        this.isProcessingQueue = false;
    }

    /**
     * Reply to a message with rate limiting
     * For own messages (fromMe), send to the chat (message.to)
     * For received messages, reply to sender (message.from)
     */
    async reply(message, content, options = {}) {
        // For your own messages, message.from is YOU, so use message.to (the chat)
        const chatId = message.fromMe ? message.to : message.from;

        return this.sendMessage(chatId, content, {
            ...options,
            quotedMessageId: message.id._serialized,
        });
    }

    /**
     * Edit a message
     */
    async editMessage(message, newContent) {
        try {
            return await message.edit(newContent);
        } catch (error) {
            logger.error('Failed to edit message:', error);
            throw error;
        }
    }

    /**
     * Delete a message
     */
    async deleteMessage(message, everyone = false) {
        try {
            return await message.delete(everyone);
        } catch (error) {
            logger.error('Failed to delete message:', error);
            throw error;
        }
    }

    /**
     * Get uptime
     */
    getUptime() {
        if (!this.startTime) return 0;
        return Date.now() - this.startTime;
    }

    /**
     * Format uptime to human readable
     */
    formatUptime() {
        const ms = this.getUptime();
        const seconds = Math.floor(ms / 1000) % 60;
        const minutes = Math.floor(ms / (1000 * 60)) % 60;
        const hours = Math.floor(ms / (1000 * 60 * 60)) % 24;
        const days = Math.floor(ms / (1000 * 60 * 60 * 24));

        const parts = [];
        if (days > 0) parts.push(`${days}d`);
        if (hours > 0) parts.push(`${hours}h`);
        if (minutes > 0) parts.push(`${minutes}m`);
        parts.push(`${seconds}s`);

        return parts.join(' ');
    }

    /**
     * Get chat by ID
     */
    async getChat(chatId) {
        return this.client.getChatById(chatId);
    }

    /**
     * Get contact by ID
     */
    async getContact(contactId) {
        return this.client.getContactById(contactId);
    }

    /**
     * Check if the bot is the sender
     */
    isFromMe(message) {
        return message.fromMe;
    }

    /**
     * Get sender number
     */
    getSender(message) {
        return message.fromMe
            ? this.client.info.wid.user
            : message.author || message.from.replace('@c.us', '').replace('@g.us', '');
    }

    /**
     * Utility sleep function
     */
    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Destroy client
     */
    async destroy() {
        if (this.client) {
            await this.client.destroy();
            this.isReady = false;
        }
    }
}

// Export singleton instance
export const whatsappClient = new WhatsAppClient();
export default whatsappClient;
