/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                                                                           ║
 * ║   █░█░█ █░█ ▄▀█ ▀█▀ █▀   █░█ █▀ █▀▀ █▀█ █▄▄ █▀█ ▀█▀                      ║
 * ║   ▀▄▀▄▀ █▀█ █▀█ ░█░ ▄█   █▄█ ▄█ ██▄ █▀▄ █▄█ █▄█ ░█░                      ║
 * ║                                                                           ║
 * ║                    Main Entry Point - v1.0.0                              ║
 * ║                                                                           ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config, validateConfig } from './core/config.js';
import { logger } from './core/logger.js';
import { whatsappClient } from './core/client.js';
import { commandHandler } from './core/handler.js';
import { pluginLoader } from './core/loader.js';

// ASCII Art Banner
const BANNER = `
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║   █░█░█ █░█ ▄▀█ ▀█▀ █▀   █░█ █▀ █▀▀ █▀█ █▄▄ █▀█ ▀█▀                      ║
║   ▀▄▀▄▀ █▀█ █▀█ ░█░ ▄█   █▄█ ▄█ ██▄ █▀▄ █▄█ █▄█ ░█░                      ║
║                                                                           ║
║              🚀 Production-Ready WhatsApp Userbot v1.0.0 🚀              ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
`;

/**
 * Main startup function
 */
async function main() {
    console.log(BANNER);

    // Validate configuration
    logger.info('Validating configuration...');
    const validation = validateConfig();

    if (!validation.valid) {
        for (const error of validation.errors) {
            logger.error(`Config Error: ${error}`);
        }
        logger.error('Please run "npm run setup" to configure the bot');
        process.exit(1);
    }

    logger.info('Configuration validated ✓');

    // Load plugins
    logger.info('Loading plugins...');
    await pluginLoader.loadAll();

    // Setup message handler
    whatsappClient.on('message_create', async (message) => {
        // Only process messages from ourselves (userbot style)
        if (!message.fromMe) return;

        try {
            await commandHandler.execute(message, whatsappClient);
        } catch (error) {
            logger.error('Message handling error:', error);
        }
    });

    // Also listen for incoming messages for features like AFK
    whatsappClient.on('message', async (message) => {
        // Skip own messages
        if (message.fromMe) return;

        // Future: Handle AFK responses, auto-replies, etc.
        // Plugins can listen to this event
    });

    // Initialize WhatsApp client
    logger.info('Connecting to WhatsApp...');
    await whatsappClient.initialize();
}

/**
 * Graceful shutdown handler
 */
async function shutdown(signal) {
    logger.info(`Received ${signal}, shutting down gracefully...`);

    try {
        await whatsappClient.destroy();
        logger.info('WhatsApp client destroyed');
    } catch (error) {
        logger.error('Error during shutdown:', error);
    }

    process.exit(0);
}

// Handle shutdown signals
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Handle uncaught errors
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    // Don't exit - try to keep running
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit - try to keep running
});

// Start the bot
main().catch((error) => {
    logger.error('Fatal error during startup:', error);
    process.exit(1);
});
