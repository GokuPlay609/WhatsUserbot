/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         TOOLS PLUGIN                                      ║
 * ║                    Utility and productivity tools                         ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config } from '../core/config.js';
import { afk, notes, pluginData } from '../core/database.js';
import { whatsappClient } from '../core/client.js';

export default {
    name: 'tools',
    description: 'Utility and productivity tools',

    commands: [
        {
            name: 'afk',
            description: 'Set AFK status',
            usage: '.afk [reason]',
            aliases: ['brb', 'away'],
            ownerOnly: true,

            async handler({ argsText, reply, react, sender }) {
                await react('💤');

                const reason = argsText || 'AFK';
                afk.set(sender, reason);

                await reply(`💤 *AFK Mode Activated*\n\n📝 Reason: ${reason}\n\n_I'll notify people who message you_`);
            },
        },

        {
            name: 'unafk',
            description: 'Turn off AFK status',
            usage: '.unafk',
            aliases: ['back', 'online'],
            ownerOnly: true,

            async handler({ reply, react, sender }) {
                const afkStatus = afk.get(sender);

                if (!afkStatus) {
                    await reply('❌ You are not AFK');
                    return;
                }

                await react('👋');
                afk.clear(sender);

                const duration = formatDuration(Date.now() - new Date(afkStatus.since).getTime());
                await reply(`👋 *Welcome back!*\n\n⏱️ You were AFK for ${duration}`);
            },
        },

        {
            name: 'save',
            description: 'Save a note',
            usage: '.save <name> <content>',
            aliases: ['note', 'set'],
            ownerOnly: true,

            async handler({ message, args, argsText, reply, react, sender }) {
                if (args.length < 2) {
                    await reply(`❌ Usage: \`${config.prefix}save <name> <content>\``);
                    return;
                }

                await react('📝');

                const name = args[0].toLowerCase();
                const content = argsText.slice(name.length).trim();

                // Check if replying to media
                let mediaType = null;
                let mediaData = null;

                if (message.hasQuotedMsg) {
                    const quoted = await message.getQuotedMessage();
                    if (quoted.hasMedia) {
                        const media = await quoted.downloadMedia();
                        if (media) {
                            mediaType = media.mimetype;
                            mediaData = media.data;
                        }
                    }
                }

                notes.save(message.from, name, content || 'Media note', sender, mediaType, mediaData);
                await reply(`✅ Note \`${name}\` saved!`);
            },
        },

        {
            name: 'get',
            description: 'Get a saved note',
            usage: '.get <name>',
            aliases: ['getnote'],
            ownerOnly: true,

            async handler({ message, args, reply, react, client }) {
                if (args.length < 1) {
                    await reply(`❌ Usage: \`${config.prefix}get <name>\``);
                    return;
                }

                const name = args[0].toLowerCase();
                const note = notes.get(message.from, name);

                if (!note) {
                    await reply(`❌ Note \`${name}\` not found`);
                    return;
                }

                await react('📋');

                if (note.media_type && note.media_data) {
                    // Send with media
                    const pkg = await import('whatsapp-web.js');
                    const { MessageMedia } = pkg.default || pkg;
                    const media = new MessageMedia(note.media_type, note.media_data, name);
                    await client.sendMessage(message.from, media, { caption: note.content });
                } else {
                    await reply(`📋 *Note: ${name}*\n\n${note.content}`);
                }
            },
        },

        {
            name: 'notes',
            description: 'List all notes',
            usage: '.notes',
            aliases: ['listnotes', 'saved'],
            ownerOnly: true,

            async handler({ message, reply, react }) {
                await react('📋');

                const notesList = notes.list(message.from);

                if (notesList.length === 0) {
                    await reply('📋 No notes saved in this chat');
                    return;
                }

                let msg = '╭━━━━ 📋 *Saved Notes* ━━━━╮\n┃\n';
                for (const name of notesList) {
                    msg += `┃ • \`${name}\`\n`;
                }
                msg += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n_Use ${config.prefix}get <name> to retrieve_`;

                await reply(msg);
            },
        },

        {
            name: 'delnote',
            description: 'Delete a note',
            usage: '.delnote <name>',
            aliases: ['rmnote', 'deletenote'],
            ownerOnly: true,

            async handler({ message, args, reply, react }) {
                if (args.length < 1) {
                    await reply(`❌ Usage: \`${config.prefix}delnote <name>\``);
                    return;
                }

                const name = args[0].toLowerCase();
                const note = notes.get(message.from, name);

                if (!note) {
                    await reply(`❌ Note \`${name}\` not found`);
                    return;
                }

                await react('🗑️');
                notes.delete(message.from, name);
                await reply(`✅ Note \`${name}\` deleted`);
            },
        },

        {
            name: 'calc',
            description: 'Calculate a math expression',
            usage: '.calc <expression>',
            aliases: ['math', '='],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide an expression to calculate');
                    return;
                }

                await react('🔢');

                try {
                    // Sanitize input - only allow math characters
                    const sanitized = argsText.replace(/[^0-9+\-*/().%\s^]/g, '');

                    if (sanitized !== argsText) {
                        await reply('❌ Invalid characters in expression');
                        return;
                    }

                    // Replace ^ with ** for power
                    const expression = sanitized.replace(/\^/g, '**');

                    // Evaluate safely
                    const result = Function(`"use strict"; return (${expression})`)();

                    await reply(`🔢 *Calculator*\n\n📝 ${argsText}\n\n✅ = \`${result}\``);
                } catch (error) {
                    await reply(`❌ Invalid expression: ${error.message}`);
                }
            },
        },

        {
            name: 'remind',
            description: 'Set a reminder',
            usage: '.remind <time> <message>',
            aliases: ['reminder', 'remindme'],
            ownerOnly: true,

            async handler({ message, args, argsText, reply, react, client }) {
                if (args.length < 2) {
                    await reply(`❌ Usage: \`${config.prefix}remind <time> <message>\`\n\nExamples:\n• .remind 5m Check the oven\n• .remind 1h Call mom\n• .remind 30s Timer done`);
                    return;
                }

                const timeStr = args[0].toLowerCase();
                const reminderMessage = argsText.slice(timeStr.length).trim();

                // Parse time
                const match = timeStr.match(/^(\d+)(s|m|h|d)$/);

                if (!match) {
                    await reply('❌ Invalid time format. Use: 30s, 5m, 1h, or 1d');
                    return;
                }

                const [, amount, unit] = match;
                const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
                const ms = parseInt(amount) * multipliers[unit];

                if (ms > 86400000 * 7) {
                    await reply('❌ Maximum reminder time is 7 days');
                    return;
                }

                await react('⏰');
                await reply(`⏰ *Reminder set!*\n\n📝 ${reminderMessage}\n⏱️ In ${amount}${unit}`);

                // Set timeout for reminder
                setTimeout(async () => {
                    try {
                        await client.sendMessage(message.from, `⏰ *Reminder!*\n\n📝 ${reminderMessage}`);
                    } catch (error) {
                        console.error('Failed to send reminder:', error);
                    }
                }, ms);
            },
        },

        {
            name: 'qr',
            description: 'Generate a QR code',
            usage: '.qr <text/url>',
            aliases: ['qrcode'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide text or URL to encode');
                    return;
                }

                await react('📱');

                // Use API to generate QR (you can replace with local generation)
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(argsText)}`;

                await reply(`📱 *QR Code Generated*\n\n🔗 [View QR](${qrUrl})\n\n📝 Data: ${argsText.substring(0, 100)}${argsText.length > 100 ? '...' : ''}`);
            },
        },

        {
            name: 'delete',
            description: 'Delete a message',
            usage: '.delete (reply to message)',
            aliases: ['del', 'd'],
            ownerOnly: true,

            async handler({ message, reply, react }) {
                if (!message.hasQuotedMsg) {
                    await reply('❌ Please reply to a message to delete');
                    return;
                }

                try {
                    const quoted = await message.getQuotedMessage();

                    if (!quoted.fromMe) {
                        await reply('❌ Can only delete my own messages');
                        return;
                    }

                    await quoted.delete(true);
                    await message.delete(true);
                } catch (error) {
                    await reply(`❌ Failed to delete: ${error.message}`);
                }
            },
        },

        {
            name: 'copy',
            description: 'Copy message text',
            usage: '.copy (reply to message)',
            aliases: ['c'],
            ownerOnly: true,

            async handler({ message, reply, react }) {
                if (!message.hasQuotedMsg) {
                    await reply('❌ Please reply to a message to copy');
                    return;
                }

                const quoted = await message.getQuotedMessage();

                if (!quoted.body) {
                    await reply('❌ No text content to copy');
                    return;
                }

                await react('📋');
                await reply(quoted.body);
            },
        },
    ],
};

/**
 * Format duration to human readable
 */
function formatDuration(ms) {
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
