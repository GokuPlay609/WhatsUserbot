/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                      WHATS USERBOT - PLUGIN LOADER                        ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * Dynamic plugin loading with hot-reload support
 */

import { readdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { config } from './config.js';
import { logger } from './logger.js';
import { commandHandler } from './handler.js';

/**
 * Plugin Loader
 */
class PluginLoader {
    constructor() {
        this.plugins = new Map();
        this.loadOrder = [];
    }

    /**
     * Load all plugins from the plugins directory
     */
    async loadAll() {
        const pluginsDir = config.paths.plugins;

        if (!existsSync(pluginsDir)) {
            logger.warn(`Plugins directory not found: ${pluginsDir}`);
            return;
        }

        const files = await readdir(pluginsDir);
        const pluginFiles = files.filter(f => f.endsWith('.js'));

        logger.info(`Loading ${pluginFiles.length} plugins...`);

        for (const file of pluginFiles) {
            try {
                await this.load(file);
            } catch (error) {
                logger.error(`Failed to load plugin ${file}:`, error);
            }
        }

        logger.info(`Loaded ${this.plugins.size} plugins with ${commandHandler.commands.size} commands`);
    }

    /**
     * Load a single plugin
     */
    async load(filename) {
        const pluginsDir = config.paths.plugins;
        const filePath = path.join(pluginsDir, filename);

        if (!existsSync(filePath)) {
            throw new Error(`Plugin file not found: ${filename}`);
        }

        // Use dynamic import with cache busting for hot-reload
        const cacheBuster = `?t=${Date.now()}`;
        const fileUrl = pathToFileURL(filePath).href + cacheBuster;

        const module = await import(fileUrl);
        const plugin = module.default || module;

        // Validate plugin structure
        if (!plugin.name) {
            throw new Error(`Plugin ${filename} must export a name`);
        }

        if (!Array.isArray(plugin.commands)) {
            throw new Error(`Plugin ${filename} must export commands array`);
        }

        // Unload if already loaded
        if (this.plugins.has(plugin.name)) {
            await this.unload(plugin.name);
        }

        // Register plugin
        this.plugins.set(plugin.name, {
            name: plugin.name,
            description: plugin.description || '',
            filename,
            commands: plugin.commands.map(c => c.name),
            onLoad: plugin.onLoad,
            onUnload: plugin.onUnload,
        });

        // Register commands
        for (const command of plugin.commands) {
            commandHandler.register({
                ...command,
                category: command.category || plugin.name,
            });
        }

        // Call onLoad hook
        if (typeof plugin.onLoad === 'function') {
            try {
                await plugin.onLoad();
            } catch (error) {
                logger.error(`Plugin ${plugin.name} onLoad error:`, error);
            }
        }

        this.loadOrder.push(plugin.name);
        logger.plugin('loaded', plugin.name);

        return plugin;
    }

    /**
     * Unload a plugin
     */
    async unload(name) {
        const plugin = this.plugins.get(name);

        if (!plugin) {
            throw new Error(`Plugin not found: ${name}`);
        }

        // Call onUnload hook
        if (typeof plugin.onUnload === 'function') {
            try {
                await plugin.onUnload();
            } catch (error) {
                logger.error(`Plugin ${name} onUnload error:`, error);
            }
        }

        // Unregister commands
        for (const cmdName of plugin.commands) {
            commandHandler.unregister(cmdName);
        }

        // Remove plugin
        this.plugins.delete(name);
        const orderIndex = this.loadOrder.indexOf(name);
        if (orderIndex > -1) {
            this.loadOrder.splice(orderIndex, 1);
        }

        logger.plugin('unloaded', name);
        return true;
    }

    /**
     * Reload a plugin
     */
    async reload(name) {
        const plugin = this.plugins.get(name);

        if (!plugin) {
            throw new Error(`Plugin not found: ${name}`);
        }

        await this.load(plugin.filename);
        logger.plugin('reloaded', name);

        return true;
    }

    /**
     * Reload all plugins
     */
    async reloadAll() {
        const pluginNames = [...this.loadOrder];

        // Unload all in reverse order
        for (const name of pluginNames.reverse()) {
            try {
                await this.unload(name);
            } catch (error) {
                logger.error(`Failed to unload ${name}:`, error);
            }
        }

        // Load all again
        await this.loadAll();

        return true;
    }

    /**
     * Get plugin by name
     */
    get(name) {
        return this.plugins.get(name);
    }

    /**
     * Get all plugins
     */
    getAll() {
        return Array.from(this.plugins.values());
    }

    /**
     * Check if plugin is loaded
     */
    isLoaded(name) {
        return this.plugins.has(name);
    }
}

// Export singleton instance
export const pluginLoader = new PluginLoader();
export default pluginLoader;
