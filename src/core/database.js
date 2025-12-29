/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                        WHATS USERBOT - DATABASE                           ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * SQLite database wrapper for persistent storage
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { config } from './config.js';
import { logger } from './logger.js';

// Ensure data directory exists
const dataDir = path.dirname(config.databasePath);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
const db = new Database(config.databasePath);
db.pragma('journal_mode = WAL');

// Initialize tables
function initializeTables() {
    // Permissions table - for sudo users and command permissions
    db.exec(`
    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_number TEXT NOT NULL UNIQUE,
      permission_level TEXT DEFAULT 'user',
      granted_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Command permissions - granular command access
    db.exec(`
    CREATE TABLE IF NOT EXISTS command_permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_number TEXT NOT NULL,
      command_name TEXT NOT NULL,
      allowed BOOLEAN DEFAULT 1,
      granted_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_number, command_name)
    )
  `);

    // Plugin data - generic key-value store for plugins
    db.exec(`
    CREATE TABLE IF NOT EXISTS plugin_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plugin_name TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(plugin_name, key)
    )
  `);

    // Notes/saved messages
    db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chat_id TEXT NOT NULL,
      name TEXT NOT NULL,
      content TEXT NOT NULL,
      media_type TEXT,
      media_data TEXT,
      created_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(chat_id, name)
    )
  `);

    // AFK status
    db.exec(`
    CREATE TABLE IF NOT EXISTS afk_status (
      user_number TEXT PRIMARY KEY,
      reason TEXT,
      since DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    logger.debug('Database tables initialized');
}

// Initialize on load
initializeTables();

/**
 * Permission Management
 */
export const permissions = {
    /**
     * Get user permission level
     */
    getLevel(userNumber) {
        const stmt = db.prepare('SELECT permission_level FROM permissions WHERE user_number = ?');
        const row = stmt.get(userNumber);
        return row?.permission_level || 'user';
    },

    /**
     * Set user permission level
     */
    setLevel(userNumber, level, grantedBy) {
        const stmt = db.prepare(`
      INSERT INTO permissions (user_number, permission_level, granted_by, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_number) DO UPDATE SET
        permission_level = excluded.permission_level,
        granted_by = excluded.granted_by,
        updated_at = CURRENT_TIMESTAMP
    `);
        stmt.run(userNumber, level, grantedBy);
        logger.info(`Permission set: ${userNumber} -> ${level} (by ${grantedBy})`);
    },

    /**
     * Get all users with a specific permission level
     */
    getUsersByLevel(level) {
        const stmt = db.prepare('SELECT user_number FROM permissions WHERE permission_level = ?');
        return stmt.all(level).map(row => row.user_number);
    },

    /**
     * Check if user can use a specific command
     */
    canUseCommand(userNumber, commandName) {
        const stmt = db.prepare(`
      SELECT allowed FROM command_permissions 
      WHERE user_number = ? AND command_name = ?
    `);
        const row = stmt.get(userNumber, commandName);
        return row?.allowed !== 0; // Allow by default if no specific permission
    },

    /**
     * Grant command permission to user
     */
    grantCommand(userNumber, commandName, grantedBy) {
        const stmt = db.prepare(`
      INSERT INTO command_permissions (user_number, command_name, allowed, granted_by)
      VALUES (?, ?, 1, ?)
      ON CONFLICT(user_number, command_name) DO UPDATE SET
        allowed = 1,
        granted_by = excluded.granted_by
    `);
        stmt.run(userNumber, commandName, grantedBy);
    },

    /**
     * Revoke command permission from user
     */
    revokeCommand(userNumber, commandName) {
        const stmt = db.prepare(`
      INSERT INTO command_permissions (user_number, command_name, allowed)
      VALUES (?, ?, 0)
      ON CONFLICT(user_number, command_name) DO UPDATE SET allowed = 0
    `);
        stmt.run(userNumber, commandName);
    },
};

/**
 * Plugin Data Store
 */
export const pluginData = {
    /**
     * Get plugin data
     */
    get(pluginName, key) {
        const stmt = db.prepare('SELECT value FROM plugin_data WHERE plugin_name = ? AND key = ?');
        const row = stmt.get(pluginName, key);
        if (!row) return null;
        try {
            return JSON.parse(row.value);
        } catch {
            return row.value;
        }
    },

    /**
     * Set plugin data
     */
    set(pluginName, key, value) {
        const valueStr = typeof value === 'string' ? value : JSON.stringify(value);
        const stmt = db.prepare(`
      INSERT INTO plugin_data (plugin_name, key, value, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(plugin_name, key) DO UPDATE SET
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `);
        stmt.run(pluginName, key, valueStr);
    },

    /**
     * Delete plugin data
     */
    delete(pluginName, key) {
        const stmt = db.prepare('DELETE FROM plugin_data WHERE plugin_name = ? AND key = ?');
        stmt.run(pluginName, key);
    },

    /**
     * Get all data for a plugin
     */
    getAll(pluginName) {
        const stmt = db.prepare('SELECT key, value FROM plugin_data WHERE plugin_name = ?');
        const rows = stmt.all(pluginName);
        const result = {};
        for (const row of rows) {
            try {
                result[row.key] = JSON.parse(row.value);
            } catch {
                result[row.key] = row.value;
            }
        }
        return result;
    },
};

/**
 * Notes/Saved Messages
 */
export const notes = {
    /**
     * Save a note
     */
    save(chatId, name, content, createdBy, mediaType = null, mediaData = null) {
        const stmt = db.prepare(`
      INSERT INTO notes (chat_id, name, content, created_by, media_type, media_data)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(chat_id, name) DO UPDATE SET
        content = excluded.content,
        media_type = excluded.media_type,
        media_data = excluded.media_data
    `);
        stmt.run(chatId, name.toLowerCase(), content, createdBy, mediaType, mediaData);
    },

    /**
     * Get a note
     */
    get(chatId, name) {
        const stmt = db.prepare('SELECT * FROM notes WHERE chat_id = ? AND name = ?');
        return stmt.get(chatId, name.toLowerCase());
    },

    /**
     * List all notes for a chat
     */
    list(chatId) {
        const stmt = db.prepare('SELECT name FROM notes WHERE chat_id = ?');
        return stmt.all(chatId).map(row => row.name);
    },

    /**
     * Delete a note
     */
    delete(chatId, name) {
        const stmt = db.prepare('DELETE FROM notes WHERE chat_id = ? AND name = ?');
        stmt.run(chatId, name.toLowerCase());
    },
};

/**
 * AFK Status
 */
export const afk = {
    /**
     * Set AFK status
     */
    set(userNumber, reason = '') {
        const stmt = db.prepare(`
      INSERT INTO afk_status (user_number, reason)
      VALUES (?, ?)
      ON CONFLICT(user_number) DO UPDATE SET
        reason = excluded.reason,
        since = CURRENT_TIMESTAMP
    `);
        stmt.run(userNumber, reason);
    },

    /**
     * Get AFK status
     */
    get(userNumber) {
        const stmt = db.prepare('SELECT * FROM afk_status WHERE user_number = ?');
        return stmt.get(userNumber);
    },

    /**
     * Clear AFK status
     */
    clear(userNumber) {
        const stmt = db.prepare('DELETE FROM afk_status WHERE user_number = ?');
        stmt.run(userNumber);
    },
};

// Export raw database for advanced queries
export { db };

export default {
    db,
    permissions,
    pluginData,
    notes,
    afk,
};
