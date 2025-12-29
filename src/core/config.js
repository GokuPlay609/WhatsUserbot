/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         WHATS USERBOT - CONFIG                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * Central configuration manager
 */

import { config as dotenvConfig } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env file
dotenvConfig({ path: path.join(__dirname, '../../.env') });

/**
 * Parse comma-separated list to array
 */
function parseList(value) {
    if (!value || value.trim() === '') return [];
    return value.split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Parse boolean from env
 */
function parseBool(value, defaultValue = false) {
    if (value === undefined || value === null) return defaultValue;
    return ['true', '1', 'yes'].includes(value.toLowerCase());
}

/**
 * Parse integer from env
 */
function parseInt(value, defaultValue) {
    const parsed = Number.parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Configuration object
 */
export const config = {
    // Bot Identity
    botName: process.env.BOT_NAME || 'WhatsUserbot',
    version: '1.0.0',

    // Owner & Permissions
    ownerNumber: process.env.OWNER_NUMBER || '',
    sudoUsers: parseList(process.env.SUDO_USERS),

    // Command Settings
    prefix: process.env.PREFIX || '.',

    // Rate Limiting
    rateLimitDelay: parseInt(process.env.RATE_LIMIT_DELAY, 1500),
    maxMessagesPerMinute: parseInt(process.env.MAX_MESSAGES_PER_MINUTE, 30),

    // Logging
    logLevel: process.env.LOG_LEVEL || 'info',

    // Database
    databasePath: process.env.DATABASE_PATH || './data/userbot.db',

    // Paths
    paths: {
        root: path.join(__dirname, '../..'),
        data: path.join(__dirname, '../../data'),
        session: path.join(__dirname, '../../data/session'),
        logs: path.join(__dirname, '../../logs'),
        plugins: path.join(__dirname, '../plugins'),
    },

    // WhatsApp Web.js settings
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu',
        ],
    },
};

/**
 * Validate configuration
 */
export function validateConfig() {
    const errors = [];

    if (!config.ownerNumber) {
        errors.push('OWNER_NUMBER is required. Run "npm run setup" to configure.');
    } else if (!/^\d{10,15}$/.test(config.ownerNumber)) {
        errors.push('OWNER_NUMBER must be a valid phone number (10-15 digits)');
    }

    if (errors.length > 0) {
        return { valid: false, errors };
    }

    return { valid: true, errors: [] };
}

/**
 * Check if a number is owner
 */
export function isOwner(number) {
    // Extract just the number part (remove @c.us suffix if present)
    const cleanNumber = number.replace('@c.us', '').replace(/\D/g, '');
    return cleanNumber === config.ownerNumber || cleanNumber.endsWith(config.ownerNumber);
}

/**
 * Check if a number is sudo (owner or in sudo list)
 */
export function isSudo(number) {
    if (isOwner(number)) return true;

    const cleanNumber = number.replace('@c.us', '').replace(/\D/g, '');
    return config.sudoUsers.some(sudo =>
        cleanNumber === sudo || cleanNumber.endsWith(sudo)
    );
}

export default config;
