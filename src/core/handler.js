/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                     WHATS USERBOT - COMMAND HANDLER                       ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * Command parser and router with permission system
 */

import { config, isOwner, isSudo } from './config.js';
import { logger } from './logger.js';
import { permissions } from './database.js';

/**
 * Command registry
 */
class CommandHandler {
    constructor() {
        this.commands = new Map();
        this.aliases = new Map();
        this.categories = new Map();
    }

    /**
     * Register a command
     */
    register(command) {
        const {
            name,
            description = 'No description',
            usage = `${config.prefix}${name}`,
            category = 'misc',
            aliases = [],
            ownerOnly = true,  // Default: only owner can use
            sudoOnly = false,
            groupOnly = false,
            privateOnly = false,
            cooldown = 0,
            handler,
        } = command;

        if (typeof handler !== 'function') {
            throw new Error(`Command ${name} must have a handler function`);
        }

        const cmd = {
            name,
            description,
            usage,
            category,
            aliases,
            ownerOnly,
            sudoOnly,
            groupOnly,
            privateOnly,
            cooldown,
            handler,
            lastUsed: new Map(),
        };

        // Register main command
        this.commands.set(name.toLowerCase(), cmd);

        // Register aliases
        for (const alias of aliases) {
            this.aliases.set(alias.toLowerCase(), name.toLowerCase());
        }

        // Add to category
        if (!this.categories.has(category)) {
            this.categories.set(category, []);
        }
        this.categories.get(category).push(name);

        logger.debug(`Registered command: ${name} (${category})`);
    }

    /**
     * Unregister a command
     */
    unregister(name) {
        const cmd = this.commands.get(name.toLowerCase());
        if (!cmd) return false;

        // Remove aliases
        for (const alias of cmd.aliases) {
            this.aliases.delete(alias.toLowerCase());
        }

        // Remove from category
        const category = this.categories.get(cmd.category);
        if (category) {
            const index = category.indexOf(name);
            if (index > -1) category.splice(index, 1);
        }

        // Remove command
        this.commands.delete(name.toLowerCase());
        logger.debug(`Unregistered command: ${name}`);
        return true;
    }

    /**
     * Get a command by name or alias
     */
    get(name) {
        const lowerName = name.toLowerCase();

        // Check direct command
        if (this.commands.has(lowerName)) {
            return this.commands.get(lowerName);
        }

        // Check aliases
        if (this.aliases.has(lowerName)) {
            return this.commands.get(this.aliases.get(lowerName));
        }

        return null;
    }

    /**
     * Get all commands
     */
    getAll() {
        return Array.from(this.commands.values());
    }

    /**
     * Get commands by category
     */
    getByCategory(category) {
        const names = this.categories.get(category) || [];
        return names.map(name => this.commands.get(name.toLowerCase())).filter(Boolean);
    }

    /**
     * Get all categories
     */
    getCategories() {
        return Array.from(this.categories.keys());
    }

    /**
     * Parse a message for commands
     */
    parse(messageBody) {
        if (!messageBody || typeof messageBody !== 'string') {
            return null;
        }

        const prefix = config.prefix;

        // Check if message starts with prefix
        if (!messageBody.startsWith(prefix)) {
            return null;
        }

        // Extract command and args
        const withoutPrefix = messageBody.slice(prefix.length).trim();
        const parts = withoutPrefix.split(/\s+/);
        const commandName = parts[0]?.toLowerCase();
        const args = parts.slice(1);
        const argsText = withoutPrefix.slice(commandName.length).trim();

        if (!commandName) {
            return null;
        }

        return {
            name: commandName,
            args,
            argsText,
            raw: messageBody,
        };
    }

    /**
     * Check if user can execute command
     */
    canExecute(command, senderNumber, isGroup) {
        // Check group/private restrictions
        if (command.groupOnly && !isGroup) {
            return { allowed: false, reason: 'This command can only be used in groups' };
        }

        if (command.privateOnly && isGroup) {
            return { allowed: false, reason: 'This command can only be used in private chat' };
        }

        // Owner can always execute
        if (isOwner(senderNumber)) {
            return { allowed: true };
        }

        // Check owner-only commands
        if (command.ownerOnly) {
            // Check if user has specific permission for this command
            if (permissions.canUseCommand(senderNumber, command.name)) {
                const level = permissions.getLevel(senderNumber);
                if (level === 'sudo' || level === 'admin') {
                    return { allowed: true };
                }
            }
            return { allowed: false, reason: 'This command is owner-only' };
        }

        // Check sudo-only commands
        if (command.sudoOnly) {
            if (isSudo(senderNumber)) {
                return { allowed: true };
            }
            return { allowed: false, reason: 'This command requires sudo permission' };
        }

        // Check cooldown
        if (command.cooldown > 0) {
            const lastUsed = command.lastUsed.get(senderNumber) || 0;
            const elapsed = Date.now() - lastUsed;
            if (elapsed < command.cooldown) {
                const remaining = Math.ceil((command.cooldown - elapsed) / 1000);
                return { allowed: false, reason: `Please wait ${remaining}s before using this command again` };
            }
        }

        return { allowed: true };
    }

    /**
     * Execute a command
     */
    async execute(message, client) {
        const body = message.body;
        const parsed = this.parse(body);

        if (!parsed) {
            return { executed: false, reason: 'not_a_command' };
        }

        const command = this.get(parsed.name);

        if (!command) {
            return { executed: false, reason: 'command_not_found', commandName: parsed.name };
        }

        // Get sender info
        // For your own messages, message.from is YOUR number, use message.to for the actual chat
        const chatId = message.fromMe ? message.to : message.from;
        const isGroup = chatId.endsWith('@g.us');
        const senderNumber = message.fromMe
            ? client.client.info.wid.user
            : (message.author || message.from);

        // Check permissions
        const { allowed, reason } = this.canExecute(command, senderNumber, isGroup);

        if (!allowed) {
            logger.warn(`Permission denied: ${command.name} by ${senderNumber} - ${reason}`);
            // Silently ignore for non-owners (don't reveal bot exists)
            return { executed: false, reason: 'permission_denied', message: reason };
        }

        // Update cooldown
        if (command.cooldown > 0) {
            command.lastUsed.set(senderNumber, Date.now());
        }

        // Execute command
        try {
            logger.command(command.name, senderNumber, parsed.argsText);

            await command.handler({
                message,
                client,
                args: parsed.args,
                argsText: parsed.argsText,
                command: command,
                isGroup,
                sender: senderNumber,
                reply: async (content, options) => client.reply(message, content, options),
                react: async (emoji) => message.react(emoji),
            });

            return { executed: true, command: command.name };
        } catch (error) {
            logger.error(`Command error [${command.name}]:`, error);

            // Try to notify user of error
            try {
                await client.reply(message, `❌ Error: ${error.message}`);
            } catch {
                // Ignore reply errors
            }

            return { executed: false, reason: 'execution_error', error };
        }
    }
}

// Export singleton instance
export const commandHandler = new CommandHandler();
export default commandHandler;
