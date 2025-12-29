/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         WHATS USERBOT - LOGGER                            ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 * 
 * Winston-based logging with file rotation and colored console output
 */

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';
import { config } from './config.js';
import fs from 'fs';

// Ensure logs directory exists
const logsDir = config.paths.logs;
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for console
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.colorize({ all: true }),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
        const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] ${level}: ${message}${metaStr}`;
    })
);

// Custom format for files
const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// Create transport for daily rotating files
const fileTransport = new DailyRotateFile({
    filename: path.join(logsDir, 'userbot-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    maxSize: '20m',
    maxFiles: '14d',
    format: fileFormat,
});

// Create transport for error logs
const errorTransport = new DailyRotateFile({
    filename: path.join(logsDir, 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    maxSize: '20m',
    maxFiles: '30d',
    level: 'error',
    format: fileFormat,
});

// Create the logger
export const logger = winston.createLogger({
    level: config.logLevel,
    transports: [
        // Console transport with colors
        new winston.transports.Console({
            format: consoleFormat,
        }),
        // Daily rotating file transport
        fileTransport,
        // Error-only file transport
        errorTransport,
    ],
});

// Add custom log methods for bot events
logger.command = (cmd, user, ...args) => {
    logger.info(`Command: ${cmd}`, { user, args: args.join(' ') });
};

logger.plugin = (action, plugin) => {
    logger.info(`Plugin ${action}: ${plugin}`);
};

logger.client = (event, details) => {
    logger.debug(`Client: ${event}`, details);
};

export default logger;
