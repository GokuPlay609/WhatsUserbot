# 🚀 WhatsUserbot

<div align="center">

```
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║   █░█░█ █░█ ▄▀█ ▀█▀ █▀   █░█ █▀ █▀▀ █▀█ █▄▄ █▀█ ▀█▀                      ║
║   ▀▄▀▄▀ █▀█ █▀█ ░█░ ▄█   █▄█ ▄█ ██▄ █▀▄ █▄█ █▄█ ░█░                      ║
║                                                                           ║
║              Production-Ready WhatsApp Userbot v1.0.0                     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)](https://nodejs.org/)
[![WhatsApp Web.js](https://img.shields.io/badge/whatsapp--web.js-1.26.0-25D366?logo=whatsapp)](https://wwebjs.dev/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**A fully modular, production-ready WhatsApp userbot with plugin architecture**

</div>

---

## ✨ Features

- 🔌 **Modular Plugin System** - Easy to extend with custom plugins
- 👑 **Owner-Only Commands** - Only you can execute commands by default
- 🛡️ **Permission System** - Grant specific users access to commands
- 🔄 **Hot-Reload** - Reload plugins without restarting
- 📱 **Session Persistence** - No QR code rescan after restart
- ⚡ **Rate Limiting** - Built-in anti-ban protection
- 🐳 **Docker Ready** - Easy deployment with Docker
- 📝 **Full Logging** - Winston-based logging with rotation

## 📦 Built-in Plugins

| Plugin | Commands |
|--------|----------|
| **Utils** | `.ping`, `.alive`, `.help`, `.info`, `.runtime` |
| **Owner** | `.eval`, `.exec`, `.reload`, `.plugins`, `.sudo`, `.permit`, `.revoke`, `.restart`, `.shutdown`, `.test` |
| **Media** | `.sticker`, `.toimg`, `.resize`, `.flip`, `.blur` |
| **Group** | `.tagall`, `.kick`, `.add`, `.promote`, `.demote`, `.groupinfo`, `.leave`, `.mute`, `.unmute` |
| **Fun** | `.ascii`, `.joke`, `.quote`, `.flip`, `.roll`, `.8ball`, `.choose`, `.rate`, `.reverse`, `.mock`, `.ship` |
| **Tools** | `.afk`, `.unafk`, `.save`, `.get`, `.notes`, `.delnote`, `.calc`, `.remind`, `.qr`, `.delete`, `.copy` |

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** or **yarn**
- **Git** (optional)

### Installation

```bash
# Clone the repository
git clone https://github.com/GokuPlay609/WhatsUserbot.git
cd WhatsUserbot

# Run the interactive setup wizard
npm run setup
```

The setup wizard will:
1. ✅ Check system requirements
2. 📦 Install dependencies
3. ⚙️ Configure your bot settings
4. 🚀 Optionally start the bot

### Manual Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit configuration
nano .env

# Start the bot
npm start
```

## ⚙️ Configuration

Edit the `.env` file with your settings:

```env
# Your WhatsApp number (with country code, no + or spaces)
OWNER_NUMBER=919876543210

# Bot name (shown in .alive)
BOT_NAME=WhatsUserbot

# Command prefix
PREFIX=.

# Sudo users (comma-separated)
SUDO_USERS=

# Rate limiting (milliseconds between messages)
RATE_LIMIT_DELAY=1500
```

## 📱 First Time Setup

1. Run `npm start`
2. Scan the QR code with WhatsApp (Settings → Linked Devices → Link a Device)
3. Send `.alive` to yourself to test!

## 🔒 Permission System

By default, **only you (the owner) can use commands**. This protects your account.

### Adding Sudo Users

```
.sudo add @user
.sudo remove @user
.sudo list
```

### Granting Specific Command Access

```
.permit ping @user    # Allow user to use .ping
.revoke ping @user    # Remove access to .ping
```

## 🔌 Creating Custom Plugins

Create a new file in `src/plugins/`:

```javascript
// src/plugins/myplugin.js

import { config } from '../core/config.js';

export default {
  name: 'myplugin',
  description: 'My custom plugin',
  
  commands: [
    {
      name: 'hello',
      description: 'Say hello',
      usage: '.hello [name]',
      aliases: ['hi'],
      ownerOnly: true,  // Only owner can use
      
      async handler({ args, reply, react }) {
        await react('👋');
        const name = args[0] || 'World';
        await reply(`Hello, ${name}!`);
      },
    },
  ],
  
  // Optional lifecycle hooks
  onLoad: async () => {
    console.log('My plugin loaded!');
  },
  
  onUnload: async () => {
    console.log('My plugin unloaded!');
  },
};
```

Then reload plugins:
```
.reload
```

See [docs/PLUGINS.md](docs/PLUGINS.md) for detailed documentation.

## 🐳 Docker Deployment

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## 📊 PM2 Deployment

```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
pm2 start ecosystem.config.js

# Enable auto-start on reboot
pm2 startup
pm2 save

# View logs
pm2 logs userbot

# Restart
pm2 restart userbot
```

## 📂 Project Structure

```
WhatsUserbot/
├── src/
│   ├── index.js           # Entry point
│   ├── core/
│   │   ├── client.js      # WhatsApp client
│   │   ├── handler.js     # Command handler
│   │   ├── loader.js      # Plugin loader
│   │   ├── config.js      # Configuration
│   │   ├── logger.js      # Logging
│   │   └── database.js    # SQLite database
│   └── plugins/
│       ├── utils.js       # Basic commands
│       ├── owner.js       # Admin commands
│       ├── media.js       # Media commands
│       ├── group.js       # Group commands
│       ├── fun.js         # Fun commands
│       └── tools.js       # Productivity tools
├── data/                  # Session & database
├── logs/                  # Log files
├── docs/                  # Documentation
├── .env                   # Configuration
├── Dockerfile             # Docker config
├── docker-compose.yml     # Docker Compose
└── ecosystem.config.js    # PM2 config
```

## ⚠️ Disclaimer

This project uses an **unofficial WhatsApp API**. WhatsApp does not officially support bots or unofficial clients.

- Use at your own risk
- Avoid spammy behavior
- Don't use for commercial purposes
- Keep rate limiting enabled

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ by the community

**Star ⭐ this repo if you find it useful!**

---

*🎵 This entire codebase was vibe coded with AI assistance.*
*The owner takes no responsibility for any chaos that ensues.*
*Use at your own risk, have fun, and don't blame me! 😎*

</div>
