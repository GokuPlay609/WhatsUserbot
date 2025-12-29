/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         OWNER PLUGIN                                      ║
 * ║            Owner-only administrative commands                             ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config, isOwner, isSudo } from '../core/config.js';
import { logger } from '../core/logger.js';
import { pluginLoader } from '../core/loader.js';
import { permissions } from '../core/database.js';
import { exec } from 'child_process';
import { promisify } from 'util';
import vm from 'vm';

const execAsync = promisify(exec);

export default {
    name: 'owner',
    description: 'Owner-only administrative commands',

    commands: [
        {
            name: 'eval',
            description: 'Evaluate JavaScript code',
            usage: '.eval <code>',
            aliases: ['ev', 'js'],
            ownerOnly: true,

            async handler({ message, client, args, argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide code to evaluate');
                    return;
                }

                await react('⚡');

                try {
                    // Create context with useful variables
                    const context = {
                        message,
                        client,
                        config,
                        logger,
                        pluginLoader,
                        permissions,
                        require: await import('module').then(m => m.createRequire(import.meta.url)),
                    };

                    // Execute code
                    let result = eval(argsText);

                    // Await if promise
                    if (result instanceof Promise) {
                        result = await result;
                    }

                    // Format result
                    let output;
                    if (typeof result === 'object') {
                        output = JSON.stringify(result, null, 2);
                    } else {
                        output = String(result);
                    }

                    // Truncate if too long
                    if (output.length > 3000) {
                        output = output.substring(0, 3000) + '\n... (truncated)';
                    }

                    await reply(`✅ *Result:*\n\`\`\`\n${output}\n\`\`\``);
                } catch (error) {
                    await reply(`❌ *Error:*\n\`\`\`\n${error.message}\n\`\`\``);
                }
            },
        },

        {
            name: 'exec',
            description: 'Execute shell command',
            usage: '.exec <command>',
            aliases: ['shell', 'sh', '$'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide a command to execute');
                    return;
                }

                await react('💻');

                try {
                    const { stdout, stderr } = await execAsync(argsText, {
                        timeout: 60000, // 1 minute timeout
                        maxBuffer: 1024 * 1024, // 1MB buffer
                    });

                    let output = '';
                    if (stdout) output += `📤 *stdout:*\n\`\`\`\n${stdout}\n\`\`\`\n`;
                    if (stderr) output += `📥 *stderr:*\n\`\`\`\n${stderr}\n\`\`\``;

                    if (!output) output = '✅ Command executed (no output)';

                    // Truncate if too long
                    if (output.length > 3000) {
                        output = output.substring(0, 3000) + '\n... (truncated)';
                    }

                    await reply(output);
                } catch (error) {
                    await reply(`❌ *Error:*\n\`\`\`\n${error.message}\n\`\`\``);
                }
            },
        },

        {
            name: 'reload',
            description: 'Reload plugins',
            usage: '.reload [plugin]',
            aliases: ['rl'],
            ownerOnly: true,

            async handler({ args, reply, react }) {
                await react('🔄');

                try {
                    if (args.length > 0) {
                        // Reload specific plugin
                        const pluginName = args[0].toLowerCase();
                        await pluginLoader.reload(pluginName);
                        await reply(`✅ Plugin \`${pluginName}\` reloaded`);
                    } else {
                        // Reload all plugins
                        await pluginLoader.reloadAll();
                        await reply(`✅ All plugins reloaded (${pluginLoader.plugins.size} plugins)`);
                    }
                } catch (error) {
                    await reply(`❌ Reload failed: ${error.message}`);
                }
            },
        },

        {
            name: 'plugins',
            description: 'List all loaded plugins',
            usage: '.plugins',
            aliases: ['pl', 'modules'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('🔌');

                const plugins = pluginLoader.getAll();

                if (plugins.length === 0) {
                    await reply('❌ No plugins loaded');
                    return;
                }

                let msg = `╭━━━━ 🔌 *Loaded Plugins* ━━━━╮\n┃\n`;

                for (const plugin of plugins) {
                    msg += `┃ 📦 *${plugin.name}*\n`;
                    msg += `┃   └ Commands: ${plugin.commands.join(', ')}\n`;
                }

                msg += `┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

                await reply(msg);
            },
        },

        {
            name: 'sudo',
            description: 'Add or remove sudo users',
            usage: '.sudo add/remove/list [@user or number]',
            aliases: ['su'],
            ownerOnly: true,

            async handler({ message, args, reply, react, sender }) {
                if (args.length === 0) {
                    await reply(`❌ Usage: \`${config.prefix}sudo add/remove/list [@user]\``);
                    return;
                }

                const action = args[0].toLowerCase();

                if (action === 'list') {
                    await react('📋');

                    const sudoUsers = permissions.getUsersByLevel('sudo');

                    if (sudoUsers.length === 0) {
                        await reply('📋 No sudo users configured');
                        return;
                    }

                    let msg = '╭━━━━ 👑 *Sudo Users* ━━━━╮\n┃\n';
                    for (const user of sudoUsers) {
                        msg += `┃ • ${user}\n`;
                    }
                    msg += '╰━━━━━━━━━━━━━━━━━━━━━━━╯';

                    await reply(msg);
                    return;
                }

                // Get target user
                let targetNumber;

                // Check if message mentions someone
                const mentions = await message.getMentions();
                if (mentions.length > 0) {
                    targetNumber = mentions[0].id.user;
                } else if (args[1]) {
                    targetNumber = args[1].replace(/\D/g, '');
                } else {
                    await reply('❌ Please mention a user or provide a phone number');
                    return;
                }

                if (action === 'add') {
                    await react('✅');
                    permissions.setLevel(targetNumber, 'sudo', sender);
                    await reply(`✅ Added \`${targetNumber}\` as sudo user`);
                } else if (action === 'remove' || action === 'rm') {
                    await react('🗑️');
                    permissions.setLevel(targetNumber, 'user', sender);
                    await reply(`✅ Removed \`${targetNumber}\` from sudo users`);
                } else {
                    await reply('❌ Invalid action. Use `add`, `remove`, or `list`');
                }
            },
        },

        {
            name: 'permit',
            description: 'Grant command permission to a user',
            usage: '.permit <command> [@user or number]',
            aliases: ['allow', 'grant'],
            ownerOnly: true,

            async handler({ message, args, reply, react, sender }) {
                if (args.length < 2) {
                    await reply(`❌ Usage: \`${config.prefix}permit <command> @user\``);
                    return;
                }

                const commandName = args[0].toLowerCase().replace(config.prefix, '');

                // Get target user
                let targetNumber;
                const mentions = await message.getMentions();
                if (mentions.length > 0) {
                    targetNumber = mentions[0].id.user;
                } else {
                    targetNumber = args[1].replace(/\D/g, '');
                }

                await react('✅');
                permissions.grantCommand(targetNumber, commandName, sender);
                await reply(`✅ Granted \`${commandName}\` permission to \`${targetNumber}\``);
            },
        },

        {
            name: 'revoke',
            description: 'Revoke command permission from a user',
            usage: '.revoke <command> [@user or number]',
            aliases: ['deny'],
            ownerOnly: true,

            async handler({ message, args, reply, react }) {
                if (args.length < 2) {
                    await reply(`❌ Usage: \`${config.prefix}revoke <command> @user\``);
                    return;
                }

                const commandName = args[0].toLowerCase().replace(config.prefix, '');

                // Get target user
                let targetNumber;
                const mentions = await message.getMentions();
                if (mentions.length > 0) {
                    targetNumber = mentions[0].id.user;
                } else {
                    targetNumber = args[1].replace(/\D/g, '');
                }

                await react('🗑️');
                permissions.revokeCommand(targetNumber, commandName);
                await reply(`✅ Revoked \`${commandName}\` permission from \`${targetNumber}\``);
            },
        },

        {
            name: 'restart',
            description: 'Restart the bot',
            usage: '.restart',
            aliases: ['reboot'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('🔄');
                await reply('🔄 Restarting...');

                // Exit with code 0 - PM2 or Docker will restart
                setTimeout(() => {
                    process.exit(0);
                }, 1000);
            },
        },

        {
            name: 'shutdown',
            description: 'Shutdown the bot',
            usage: '.shutdown',
            aliases: ['stop', 'die'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('👋');
                await reply('👋 Shutting down...');

                // Exit with code 1 to signal intentional shutdown
                setTimeout(() => {
                    process.exit(1);
                }, 1000);
            },
        },

        {
            name: 'test',
            description: 'Run self-diagnostics',
            usage: '.test',
            aliases: ['selftest', 'diag', 'diagnostics'],
            ownerOnly: true,

            async handler({ message, client, reply, react }) {
                await react('🧪');

                const results = [];
                let passed = 0;
                let failed = 0;

                const check = (name, condition, errorMsg = '') => {
                    if (condition) {
                        results.push(`✅ ${name}`);
                        passed++;
                    } else {
                        results.push(`❌ ${name}${errorMsg ? ': ' + errorMsg : ''}`);
                        failed++;
                    }
                };

                // Test 1: Config
                check('Config loaded', config.ownerNumber && config.prefix);

                // Test 2: Plugins loaded
                const plugins = pluginLoader.getAll();
                check('Plugins loaded', plugins.length >= 5, `Only ${plugins.length} plugins`);

                // Test 3: Commands registered
                const { commandHandler } = await import('../core/handler.js');
                const commands = commandHandler.getAll();
                check('Commands registered', commands.length >= 20, `Only ${commands.length} commands`);

                // Test 4: Database
                const { pluginData, permissions: perms } = await import('../core/database.js');
                try {
                    pluginData.set('_test', '_key', 'value');
                    const val = pluginData.get('_test', '_key');
                    check('Database read/write', val === 'value');
                    pluginData.delete('_test', '_key');
                } catch (e) {
                    check('Database read/write', false, e.message);
                }

                // Test 5: Client connected
                check('WhatsApp connected', client.isReady);

                // Test 6: Uptime
                const uptime = client.getUptime();
                check('Uptime tracking', uptime > 0);

                // Test 7: Message queue
                check('Message queue', Array.isArray(client.messageQueue));

                // Test 8: Rate limiting
                check('Rate limiting', config.rateLimitDelay > 0);

                // Test 9: Session path exists
                const fs = await import('fs');
                check('Session directory', fs.existsSync(config.paths.session));

                // Test 10: Logging
                check('Logger configured', logger && typeof logger.info === 'function');

                // Build report
                const report = `
╭━━━━ 🧪 *Self-Diagnostics* ━━━━╮
┃
┃ 📊 *Results:* ${passed}/${passed + failed} passed
┃
${results.map(r => `┃ ${r}`).join('\n')}
┃
┃ 🔌 *Plugins:* ${plugins.map(p => p.name).join(', ')}
┃ 📝 *Commands:* ${commands.length}
┃ ⏱️ *Uptime:* ${client.formatUptime()}
┃
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯

${failed === 0 ? '🎉 All tests passed!' : `⚠️ ${failed} test(s) failed`}
                `.trim();

                await reply(report);
            },
        },
    ],
};
