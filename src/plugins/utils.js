/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         UTILS PLUGIN                                      ║
 * ║                   Basic utility commands                                  ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config } from '../core/config.js';
import { whatsappClient } from '../core/client.js';
import { commandHandler } from '../core/handler.js';
import { pluginLoader } from '../core/loader.js';
import os from 'os';

export default {
    name: 'utils',
    description: 'Basic utility commands',

    commands: [
        {
            name: 'ping',
            description: 'Check bot response time',
            usage: '.ping',
            aliases: ['p'],
            ownerOnly: true,

            async handler({ message, reply, react }) {
                const start = Date.now();
                await react('🏓');
                const latency = Date.now() - start;

                await reply(`🏓 *Pong!*\n⏱️ Latency: \`${latency}ms\``);
            },
        },

        {
            name: 'alive',
            description: 'Check if bot is running',
            usage: '.alive',
            aliases: ['a'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('💚');

                const uptime = whatsappClient.formatUptime();
                const memUsage = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);

                const aliveMsg = `
╭━━━━━━━━━━━━━━━━━━━━━╮
┃ 🤖 *${config.botName}*
┃━━━━━━━━━━━━━━━━━━━━━
┃ ✅ Status: *Online*
┃ ⏱️ Uptime: *${uptime}*
┃ 💾 Memory: *${memUsage} MB*
┃ 📡 Prefix: *${config.prefix}*
╰━━━━━━━━━━━━━━━━━━━━━╯

_Use ${config.prefix}help to see commands_
        `.trim();

                await reply(aliveMsg);
            },
        },

        {
            name: 'help',
            description: 'Show all commands or specific command help',
            usage: '.help [command]',
            aliases: ['h', 'menu'],
            ownerOnly: true,

            async handler({ args, reply, react }) {
                await react('📚');

                // If specific command requested
                if (args.length > 0) {
                    const cmdName = args[0].toLowerCase().replace(config.prefix, '');
                    const cmd = commandHandler.get(cmdName);

                    if (!cmd) {
                        await reply(`❌ Command \`${cmdName}\` not found`);
                        return;
                    }

                    const helpMsg = `
╭━━━━ 📖 *Command Help* ━━━━╮
┃ 
┃ 📌 *Name:* ${cmd.name}
┃ 📝 *Description:* ${cmd.description}
┃ 💡 *Usage:* \`${cmd.usage}\`
┃ 🏷️ *Aliases:* ${cmd.aliases.length ? cmd.aliases.map(a => `\`${a}\``).join(', ') : 'None'}
┃ 📂 *Category:* ${cmd.category}
┃ 👑 *Owner Only:* ${cmd.ownerOnly ? 'Yes' : 'No'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━╯
          `.trim();

                    await reply(helpMsg);
                    return;
                }

                // Show all commands grouped by category
                const categories = commandHandler.getCategories();
                let helpMsg = `
╭━━━━ 📚 *${config.botName} Commands* ━━━━╮
┃ Prefix: *${config.prefix}*
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯

`;

                for (const category of categories) {
                    const commands = commandHandler.getByCategory(category);
                    if (commands.length === 0) continue;

                    const emoji = getCategoryEmoji(category);
                    helpMsg += `${emoji} *${category.toUpperCase()}*\n`;

                    for (const cmd of commands) {
                        helpMsg += `  ┃ \`${config.prefix}${cmd.name}\` - ${cmd.description}\n`;
                    }
                    helpMsg += '\n';
                }

                helpMsg += `\n💡 _Use ${config.prefix}help <command> for detailed info_`;

                await reply(helpMsg);
            },
        },

        {
            name: 'info',
            description: 'Show bot and system information',
            usage: '.info',
            aliases: ['botinfo', 'status'],
            ownerOnly: true,

            async handler({ client, reply, react }) {
                await react('ℹ️');

                const uptime = whatsappClient.formatUptime();
                const memUsage = process.memoryUsage();
                const plugins = pluginLoader.getAll();
                const commands = commandHandler.getAll();

                const infoMsg = `
╭━━━━ ℹ️ *Bot Information* ━━━━╮
┃
┃ 🤖 *Bot:* ${config.botName}
┃ 📱 *Version:* v${config.version}
┃ 👑 *Owner:* ${config.ownerNumber}
┃
┣━━━━ 📊 *Statistics* ━━━━━━━╮
┃
┃ 🔌 *Plugins:* ${plugins.length}
┃ 📝 *Commands:* ${commands.length}
┃ ⏱️ *Uptime:* ${uptime}
┃
┣━━━━ 💻 *System* ━━━━━━━━━━╮
┃
┃ 🖥️ *Platform:* ${os.platform()} ${os.arch()}
┃ 📀 *Node.js:* ${process.version}
┃ 💾 *Memory:* ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB / ${Math.round(memUsage.heapTotal / 1024 / 1024)}MB
┃ 🔄 *CPU:* ${os.cpus()[0]?.model || 'Unknown'}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯
        `.trim();

                await reply(infoMsg);
            },
        },

        {
            name: 'runtime',
            description: 'Show bot uptime',
            usage: '.runtime',
            aliases: ['uptime', 'up'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('⏱️');
                const uptime = whatsappClient.formatUptime();
                await reply(`⏱️ *Uptime:* ${uptime}`);
            },
        },
    ],
};

/**
 * Get emoji for category
 */
function getCategoryEmoji(category) {
    const emojis = {
        utils: '🔧',
        media: '🖼️',
        group: '👥',
        owner: '👑',
        fun: '🎮',
        tools: '🛠️',
        misc: '📦',
    };
    return emojis[category.toLowerCase()] || '📁';
}
