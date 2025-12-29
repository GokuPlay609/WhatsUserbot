/**
 * PM2 Ecosystem Configuration
 * 
 * Usage:
 *   pm2 start ecosystem.config.js
 *   pm2 logs userbot
 *   pm2 restart userbot
 *   pm2 stop userbot
 */

module.exports = {
    apps: [
        {
            name: 'userbot',
            script: 'src/index.js',

            // Instances (set to 1 for WhatsApp - single session)
            instances: 1,

            // Auto-restart settings
            autorestart: true,
            watch: false,
            max_memory_restart: '1G',

            // Restart on crash with delay
            restart_delay: 5000,
            max_restarts: 10,

            // Environment
            env: {
                NODE_ENV: 'development',
            },
            env_production: {
                NODE_ENV: 'production',
            },

            // Logging
            log_date_format: 'YYYY-MM-DD HH:mm:ss',
            error_file: 'logs/pm2-error.log',
            out_file: 'logs/pm2-out.log',
            merge_logs: true,

            // Startup script for auto-start on reboot
            // Run: pm2 startup
            // Then: pm2 save
        },
    ],
};
