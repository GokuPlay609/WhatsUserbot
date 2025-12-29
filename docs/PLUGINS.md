# 🔌 Plugin Development Guide

This guide explains how to create custom plugins for WhatsUserbot.

## Plugin Structure

Every plugin is a JavaScript ES module that exports a default object with the following structure:

```javascript
export default {
  // Required: Unique plugin name
  name: 'myplugin',
  
  // Optional: Plugin description
  description: 'My awesome plugin',
  
  // Required: Array of commands
  commands: [
    {
      // Command definition (see below)
    },
  ],
  
  // Optional: Called when plugin is loaded
  onLoad: async (client) => {
    // Initialization code
  },
  
  // Optional: Called when plugin is unloaded
  onUnload: async () => {
    // Cleanup code
  },
};
```

## Command Structure

Each command in the `commands` array should have:

```javascript
{
  // Required: Command name (used as .commandname)
  name: 'greet',
  
  // Required: Description for help menu
  description: 'Send a greeting',
  
  // Optional: Usage example
  usage: '.greet [name]',
  
  // Optional: Command aliases
  aliases: ['hi', 'hello'],
  
  // Optional: Category (defaults to plugin name)
  category: 'custom',
  
  // Optional: Restrict to owner only (default: true)
  ownerOnly: true,
  
  // Optional: Require sudo permission
  sudoOnly: false,
  
  // Optional: Only work in groups
  groupOnly: false,
  
  // Optional: Only work in private chats
  privateOnly: false,
  
  // Optional: Cooldown in milliseconds
  cooldown: 5000,
  
  // Required: Handler function
  handler: async (ctx) => {
    // Command logic
  },
}
```

## Handler Context

The `handler` function receives a context object with:

```javascript
async handler({
  message,      // Original WhatsApp message object
  client,       // WhatsApp client instance
  args,         // Array of command arguments
  argsText,     // Raw text after command name
  command,      // Command definition object
  isGroup,      // Boolean: is this a group chat?
  sender,       // Sender's number
  reply,        // Function: reply(content, options)
  react,        // Function: react(emoji)
}) {
  // Your code here
}
```

## Examples

### Basic Command

```javascript
{
  name: 'ping',
  description: 'Ping pong!',
  usage: '.ping',
  ownerOnly: true,
  
  async handler({ reply, react }) {
    await react('🏓');
    await reply('Pong!');
  },
}
```

### Command with Arguments

```javascript
{
  name: 'say',
  description: 'Echo a message',
  usage: '.say <message>',
  ownerOnly: true,
  
  async handler({ argsText, reply }) {
    if (!argsText) {
      await reply('Please provide a message');
      return;
    }
    await reply(argsText);
  },
}
```

### Working with Media

```javascript
{
  name: 'download',
  description: 'Download replied media',
  usage: '.download',
  ownerOnly: true,
  
  async handler({ message, reply, react }) {
    if (!message.hasQuotedMsg) {
      await reply('Reply to a media message');
      return;
    }
    
    const quoted = await message.getQuotedMessage();
    
    if (!quoted.hasMedia) {
      await reply('No media found');
      return;
    }
    
    await react('⏳');
    const media = await quoted.downloadMedia();
    
    // Do something with media.data (base64)
    // media.mimetype, media.filename
    
    await react('✅');
  },
}
```

### Group Commands

```javascript
{
  name: 'members',
  description: 'Count group members',
  usage: '.members',
  ownerOnly: true,
  groupOnly: true,
  
  async handler({ message, reply }) {
    const chat = await message.getChat();
    const count = chat.participants.length;
    await reply(`This group has ${count} members`);
  },
}
```

### Using the Database

```javascript
import { pluginData } from '../core/database.js';

export default {
  name: 'counter',
  description: 'A counter plugin',
  
  commands: [
    {
      name: 'count',
      description: 'Increment counter',
      ownerOnly: true,
      
      async handler({ reply }) {
        // Get current count
        let count = pluginData.get('counter', 'value') || 0;
        count++;
        
        // Save new count
        pluginData.set('counter', 'value', count);
        
        await reply(`Count: ${count}`);
      },
    },
  ],
};
```

### Command with Cooldown

```javascript
{
  name: 'spam',
  description: 'Protected from spam',
  ownerOnly: true,
  cooldown: 10000, // 10 seconds
  
  async handler({ reply }) {
    await reply('This command has a 10 second cooldown');
  },
}
```

## Using External APIs

```javascript
{
  name: 'weather',
  description: 'Get weather info',
  usage: '.weather <city>',
  ownerOnly: true,
  
  async handler({ argsText, reply, react }) {
    if (!argsText) {
      await reply('Please provide a city name');
      return;
    }
    
    await react('🌤️');
    
    try {
      const response = await fetch(
        `https://api.example.com/weather?city=${encodeURIComponent(argsText)}`
      );
      const data = await response.json();
      
      await reply(`Weather in ${argsText}: ${data.temperature}°C`);
    } catch (error) {
      await reply(`Error: ${error.message}`);
    }
  },
}
```

## Best Practices

1. **Always use try-catch** for async operations
2. **React first** to show the command is processing
3. **Validate inputs** before processing
4. **Keep commands focused** - one command, one job
5. **Use rate limiting** for API calls
6. **Log important events** using the logger
7. **Clean up resources** in `onUnload`

## File Location

Place your plugin files in:
```
src/plugins/yourplugin.js
```

## Loading Plugins

Plugins are automatically loaded when the bot starts. To reload:

```
.reload           # Reload all plugins
.reload myplugin  # Reload specific plugin
```

## Debugging

Check logs for errors:
- Console output
- `logs/userbot-*.log` files
- `logs/error-*.log` for errors only

Use the logger in your plugin:
```javascript
import { logger } from '../core/logger.js';

logger.info('My plugin did something');
logger.error('Something went wrong', error);
logger.debug('Debug info', { data: 'value' });
```
