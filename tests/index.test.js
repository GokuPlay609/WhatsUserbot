/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                    WHATS USERBOT - TEST SUITE                             ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * Internal tests to verify core functionality
 * Run with: npm test
 */

import { describe, it, before } from 'node:test';
import assert from 'node:assert';

// ═══════════════════════════════════════════════════════════════
// CONFIG TESTS
// ═══════════════════════════════════════════════════════════════

describe('Config Module', async () => {
    let config, validateConfig, isOwner, isSudo;

    before(async () => {
        // Set test environment
        process.env.OWNER_NUMBER = '919999999999';
        process.env.SUDO_USERS = '918888888888,917777777777';
        process.env.PREFIX = '.';
        process.env.BOT_NAME = 'TestBot';

        const configModule = await import('../src/core/config.js');
        config = configModule.config;
        validateConfig = configModule.validateConfig;
        isOwner = configModule.isOwner;
        isSudo = configModule.isSudo;
    });

    it('should load config values', () => {
        assert.strictEqual(config.prefix, '.');
        assert.strictEqual(config.botName, 'TestBot');
    });

    it('should validate owner number', () => {
        const result = validateConfig();
        assert.strictEqual(result.valid, true);
    });

    it('should detect owner correctly', () => {
        assert.strictEqual(isOwner('919999999999'), true);
        assert.strictEqual(isOwner('919999999999@c.us'), true);
        assert.strictEqual(isOwner('918888888888'), false);
    });

    it('should detect sudo users correctly', () => {
        assert.strictEqual(isSudo('919999999999'), true); // Owner is sudo
        assert.strictEqual(isSudo('918888888888'), true);  // Explicit sudo
        assert.strictEqual(isSudo('916666666666'), false); // Not sudo
    });
});

// ═══════════════════════════════════════════════════════════════
// COMMAND HANDLER TESTS
// ═══════════════════════════════════════════════════════════════

describe('Command Handler', async () => {
    let commandHandler;

    before(async () => {
        process.env.PREFIX = '.';
        const handlerModule = await import('../src/core/handler.js');
        commandHandler = handlerModule.commandHandler;

        // Register test command
        commandHandler.register({
            name: 'testcmd',
            description: 'Test command',
            aliases: ['tc'],
            ownerOnly: false,
            handler: async () => 'success',
        });
    });

    it('should parse commands correctly', () => {
        const result = commandHandler.parse('.testcmd arg1 arg2');
        assert.strictEqual(result.name, 'testcmd');
        assert.deepStrictEqual(result.args, ['arg1', 'arg2']);
        assert.strictEqual(result.argsText, 'arg1 arg2');
    });

    it('should return null for non-commands', () => {
        assert.strictEqual(commandHandler.parse('hello'), null);
        assert.strictEqual(commandHandler.parse(''), null);
        assert.strictEqual(commandHandler.parse(null), null);
    });

    it('should get command by name', () => {
        const cmd = commandHandler.get('testcmd');
        assert.strictEqual(cmd.name, 'testcmd');
    });

    it('should get command by alias', () => {
        const cmd = commandHandler.get('tc');
        assert.strictEqual(cmd.name, 'testcmd');
    });

    it('should return null for unknown command', () => {
        assert.strictEqual(commandHandler.get('unknowncmd'), null);
    });
});

// ═══════════════════════════════════════════════════════════════
// PLUGIN LOADER TESTS
// ═══════════════════════════════════════════════════════════════

describe('Plugin Loader', async () => {
    let pluginLoader;

    before(async () => {
        const loaderModule = await import('../src/core/loader.js');
        pluginLoader = loaderModule.pluginLoader;
    });

    it('should load all plugins without errors', async () => {
        await pluginLoader.loadAll();
        const plugins = pluginLoader.getAll();
        assert.ok(plugins.length > 0, 'Should have loaded at least one plugin');
    });

    it('should have core plugins loaded', () => {
        assert.ok(pluginLoader.isLoaded('utils'), 'Utils plugin should be loaded');
        assert.ok(pluginLoader.isLoaded('owner'), 'Owner plugin should be loaded');
        assert.ok(pluginLoader.isLoaded('fun'), 'Fun plugin should be loaded');
    });
});

// ═══════════════════════════════════════════════════════════════
// DATABASE TESTS
// ═══════════════════════════════════════════════════════════════

describe('Database', async () => {
    let db, permissions, pluginData, notes;

    before(async () => {
        process.env.DATABASE_PATH = './data/test.db';
        const dbModule = await import('../src/core/database.js');
        db = dbModule.db;
        permissions = dbModule.permissions;
        pluginData = dbModule.pluginData;
        notes = dbModule.notes;
    });

    it('should set and get plugin data', () => {
        pluginData.set('test', 'key1', 'value1');
        assert.strictEqual(pluginData.get('test', 'key1'), 'value1');
    });

    it('should store complex data as JSON', () => {
        const obj = { foo: 'bar', num: 42 };
        pluginData.set('test', 'complex', obj);
        const result = pluginData.get('test', 'complex');
        assert.deepStrictEqual(result, obj);
    });

    it('should set and get permissions', () => {
        permissions.setLevel('911234567890', 'sudo', 'test');
        assert.strictEqual(permissions.getLevel('911234567890'), 'sudo');
    });

    it('should save and retrieve notes', () => {
        notes.save('test-chat', 'myNote', 'Hello World', 'tester');
        const note = notes.get('test-chat', 'myNote');
        assert.strictEqual(note.content, 'Hello World');
    });
});

// ═══════════════════════════════════════════════════════════════
// UTILITY FUNCTION TESTS
// ═══════════════════════════════════════════════════════════════

describe('Utility Functions', async () => {
    it('should format uptime correctly', async () => {
        const clientModule = await import('../src/core/client.js');
        const client = clientModule.whatsappClient;

        // Manually set start time for testing
        client.startTime = Date.now() - (2 * 60 * 60 * 1000 + 30 * 60 * 1000 + 45 * 1000);
        const uptime = client.formatUptime();

        assert.ok(uptime.includes('2h'), 'Should include hours');
        assert.ok(uptime.includes('30m'), 'Should include minutes');
    });
});

console.log('\n🧪 Running WhatsUserbot Test Suite...\n');
