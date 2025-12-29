/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         GROUP PLUGIN                                      ║
 * ║                   Group management commands                               ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config } from '../core/config.js';

export default {
    name: 'group',
    description: 'Group management commands',

    commands: [
        {
            name: 'tagall',
            description: 'Mention all group members',
            usage: '.tagall [message]',
            aliases: ['ta', 'mentionall', '@all'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, argsText, reply, react, client }) {
                await react('📢');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    const participants = chat.participants;

                    // Build mention list using participant IDs directly
                    let mentionText = argsText ? `*${argsText}*\n\n` : '📢 *Attention Everyone!*\n\n';
                    const mentions = [];

                    for (const participant of participants) {
                        // Use the serialized ID as the mention identifier
                        mentions.push(participant.id._serialized);
                        mentionText += `@${participant.id.user} `;
                    }

                    // Get the correct chat ID for sending
                    const chatId = message.fromMe ? message.to : message.from;

                    await client.client.sendMessage(chatId, mentionText, {
                        mentions: mentions
                    });
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'kick',
            description: 'Remove a member from the group',
            usage: '.kick @user',
            aliases: ['remove'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('👢');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    // Check if bot is admin
                    const me = chat.participants.find(p => p.id._serialized === message.to);
                    if (!me?.isAdmin) {
                        await reply('❌ I need to be an admin to kick members');
                        return;
                    }

                    // Get mentioned users
                    const mentions = await message.getMentions();

                    if (mentions.length === 0) {
                        await reply('❌ Please mention the user to kick');
                        return;
                    }

                    for (const contact of mentions) {
                        await chat.removeParticipants([contact.id._serialized]);
                    }

                    await reply(`✅ Removed ${mentions.length} member(s)`);
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'add',
            description: 'Add a member to the group',
            usage: '.add <phone number>',
            aliases: [],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, args, reply, react }) {
                if (args.length === 0) {
                    await reply('❌ Please provide a phone number');
                    return;
                }

                await react('➕');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    // Check if bot is admin
                    const me = chat.participants.find(p => p.id._serialized === message.to);
                    if (!me?.isAdmin) {
                        await reply('❌ I need to be an admin to add members');
                        return;
                    }

                    const number = args[0].replace(/\D/g, '');
                    const participantId = `${number}@c.us`;

                    await chat.addParticipants([participantId]);
                    await reply(`✅ Added ${number} to the group`);
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'promote',
            description: 'Make a member an admin',
            usage: '.promote @user',
            aliases: ['admin'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('👑');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    const mentions = await message.getMentions();

                    if (mentions.length === 0) {
                        await reply('❌ Please mention the user to promote');
                        return;
                    }

                    for (const contact of mentions) {
                        await chat.promoteParticipants([contact.id._serialized]);
                    }

                    await reply(`✅ Promoted ${mentions.length} member(s) to admin`);
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'demote',
            description: 'Remove admin status from a member',
            usage: '.demote @user',
            aliases: ['unadmin'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('⬇️');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    const mentions = await message.getMentions();

                    if (mentions.length === 0) {
                        await reply('❌ Please mention the user to demote');
                        return;
                    }

                    for (const contact of mentions) {
                        await chat.demoteParticipants([contact.id._serialized]);
                    }

                    await reply(`✅ Demoted ${mentions.length} member(s)`);
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'groupinfo',
            description: 'Get group information',
            usage: '.groupinfo',
            aliases: ['gi', 'ginfo'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react, client }) {
                await react('ℹ️');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    const admins = chat.participants.filter(p => p.isAdmin || p.isSuperAdmin);
                    const owner = chat.participants.find(p => p.isSuperAdmin);


                    // Parse creation date properly (handle both seconds and milliseconds)
                    let createdDate = 'Unknown';
                    if (chat.createdAt) {
                        // If timestamp is too large to be seconds (after year 3000), it's already in ms
                        const timestamp = chat.createdAt > 32503680000 ? chat.createdAt : chat.createdAt * 1000;
                        createdDate = new Date(timestamp).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                        });
                    }

                    const info = `
╭━━━━ ℹ️ *Group Info* ━━━━╮
┃
┃ 📛 *Name:* ${chat.name}
┃ 🆔 *ID:* ${chat.id._serialized}
┃ 👥 *Members:* ${chat.participants.length}
┃ 👑 *Admins:* ${admins.length}
┃ 📝 *Description:*
┃ ${chat.description || 'No description'}
┃
┃ 🗓️ *Created:* ${createdDate}
┃ 👤 *Owner:* ${owner ? `@${owner.id.user}` : 'Unknown'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━╯
          `.trim();

                    // Get the correct chat ID for sending
                    const chatId = message.fromMe ? message.to : message.from;

                    await client.client.sendMessage(chatId, info, {
                        mentions: owner ? [owner.id._serialized] : [],
                    });
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'leave',
            description: 'Leave the current group',
            usage: '.leave',
            aliases: ['bye', 'exit'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('👋');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    await reply('👋 Goodbye!');
                    await chat.leave();
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'mute',
            description: 'Mute group (only admins can send messages)',
            usage: '.mute',
            aliases: ['close'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('🔇');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    await chat.setMessagesAdminsOnly(true);
                    await reply('🔇 Group muted - only admins can send messages');
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },

        {
            name: 'unmute',
            description: 'Unmute group (everyone can send messages)',
            usage: '.unmute',
            aliases: ['open'],
            ownerOnly: true,
            groupOnly: true,

            async handler({ message, reply, react }) {
                await react('🔊');

                try {
                    const chat = await message.getChat();

                    if (!chat.isGroup) {
                        await reply('❌ This command can only be used in groups');
                        return;
                    }

                    await chat.setMessagesAdminsOnly(false);
                    await reply('🔊 Group unmuted - everyone can send messages');
                } catch (error) {
                    await reply(`❌ Error: ${error.message}`);
                }
            },
        },
    ],
};
