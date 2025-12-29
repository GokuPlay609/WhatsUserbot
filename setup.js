#!/usr/bin/env node

/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                                                                           ║
 * ║   █░█░█ █░█ ▄▀█ ▀█▀ █▀   █░█ █▀ █▀▀ █▀█ █▄▄ █▀█ ▀█▀                      ║
 * ║   ▀▄▀▄▀ █▀█ █▀█ ░█░ ▄█   █▄█ ▄█ ██▄ █▀▄ █▄█ █▄█ ░█░                      ║
 * ║                                                                           ║
 * ║                    Interactive Setup Wizard v1.0                          ║
 * ║                                                                           ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import inquirer from 'inquirer';
import chalk from 'chalk';
import gradient from 'gradient-string';
import ora from 'ora';
import fs from 'fs/promises';
import { existsSync } from 'fs';
import { execSync, spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ═══════════════════════════════════════════════════════════════
// BEAUTIFUL ASCII ART & STYLING
// ═══════════════════════════════════════════════════════════════

const BANNER = `
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║   █░█░█ █░█ ▄▀█ ▀█▀ █▀   █░█ █▀ █▀▀ █▀█ █▄▄ █▀█ ▀█▀                      ║
║   ▀▄▀▄▀ █▀█ █▀█ ░█░ ▄█   █▄█ ▄█ ██▄ █▀▄ █▄█ █▄█ ░█░                      ║
║                                                                           ║
║          🚀 Production-Ready WhatsApp Userbot Setup Wizard 🚀            ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
`;

const coolGradient = gradient(['#ff6b6b', '#4ecdc4', '#45b7d1', '#96c93d']);
const successGradient = gradient(['#00b894', '#00cec9', '#0984e3']);
const warningGradient = gradient(['#fdcb6e', '#e17055', '#d63031']);

const icons = {
  success: chalk.green('✔'),
  error: chalk.red('✖'),
  warning: chalk.yellow('⚠'),
  info: chalk.blue('ℹ'),
  rocket: '🚀',
  gear: '⚙️',
  lock: '🔒',
  phone: '📱',
  folder: '📁',
  check: '✅',
  sparkles: '✨',
  fire: '🔥',
  shield: '🛡️',
};

// ═══════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const clearScreen = () => {
  console.clear();
};

const printBanner = () => {
  console.log(coolGradient(BANNER));
};

const printSection = (title, icon = icons.gear) => {
  console.log('\n' + chalk.dim('─'.repeat(60)));
  console.log(`${icon}  ${chalk.bold.cyan(title)}`);
  console.log(chalk.dim('─'.repeat(60)) + '\n');
};

const printSuccess = (message) => {
  console.log(`${icons.success} ${chalk.green(message)}`);
};

const printWarning = (message) => {
  console.log(`${icons.warning} ${chalk.yellow(message)}`);
};

const printError = (message) => {
  console.log(`${icons.error} ${chalk.red(message)}`);
};

const printInfo = (message) => {
  console.log(`${icons.info} ${chalk.blue(message)}`);
};

// ═══════════════════════════════════════════════════════════════
// SETUP STEPS
// ═══════════════════════════════════════════════════════════════

async function checkNodeVersion() {
  const spinner = ora('Checking Node.js version...').start();
  await sleep(500);
  
  const nodeVersion = process.version;
  const major = parseInt(nodeVersion.slice(1).split('.')[0]);
  
  if (major < 18) {
    spinner.fail(chalk.red(`Node.js ${nodeVersion} detected. Minimum required: v18.0.0`));
    console.log(`\n${icons.info} Please upgrade Node.js: ${chalk.cyan('https://nodejs.org/')}\n`);
    process.exit(1);
  }
  
  spinner.succeed(chalk.green(`Node.js ${nodeVersion} detected ${icons.check}`));
  return true;
}

async function checkChromium() {
  const spinner = ora('Checking for Chromium/Chrome...').start();
  await sleep(500);
  
  try {
    // Check for common chromium paths
    const chromePaths = [
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
    ];
    
    let found = false;
    for (const chromePath of chromePaths) {
      if (existsSync(chromePath)) {
        found = true;
        spinner.succeed(chalk.green(`Chrome/Chromium found at ${chromePath} ${icons.check}`));
        break;
      }
    }
    
    if (!found) {
      spinner.warn(chalk.yellow('Chrome/Chromium not found in standard paths'));
      printInfo('Puppeteer will download Chromium during installation');
    }
  } catch {
    spinner.warn(chalk.yellow('Could not verify Chrome installation'));
  }
  
  return true;
}

async function installDependencies() {
  printSection('Installing Dependencies', icons.folder);
  
  const spinner = ora('Installing npm packages...').start();
  
  return new Promise((resolve, reject) => {
    const install = spawn('npm', ['install'], {
      cwd: __dirname,
      stdio: ['inherit', 'pipe', 'pipe'],
    });
    
    let output = '';
    
    install.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    install.stderr.on('data', (data) => {
      output += data.toString();
    });
    
    install.on('close', (code) => {
      if (code === 0) {
        spinner.succeed(chalk.green(`Dependencies installed successfully! ${icons.check}`));
        resolve(true);
      } else {
        spinner.fail(chalk.red('Failed to install dependencies'));
        console.log(output);
        reject(new Error('npm install failed'));
      }
    });
    
    install.on('error', (err) => {
      spinner.fail(chalk.red('Failed to run npm install'));
      reject(err);
    });
  });
}

async function createDirectories() {
  const spinner = ora('Creating directory structure...').start();
  await sleep(300);
  
  const dirs = [
    'data',
    'data/session',
    'logs',
    'src',
    'src/core',
    'src/plugins',
    'docs',
  ];
  
  for (const dir of dirs) {
    const dirPath = path.join(__dirname, dir);
    await fs.mkdir(dirPath, { recursive: true });
  }
  
  spinner.succeed(chalk.green(`Directory structure created ${icons.check}`));
  return true;
}

async function configureBot() {
  printSection('Bot Configuration', icons.gear);
  
  console.log(chalk.dim('Let\'s configure your userbot. You can change these settings later in .env\n'));
  
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'ownerNumber',
      message: `${icons.phone} Your WhatsApp number (with country code, no + or spaces):`,
      validate: (input) => {
        if (!input) return 'Phone number is required';
        if (!/^\d{10,15}$/.test(input)) return 'Enter a valid phone number (10-15 digits)';
        return true;
      },
      transformer: (input) => chalk.cyan(input),
    },
    {
      type: 'input',
      name: 'botName',
      message: `${icons.sparkles} Bot name (shown in .alive command):`,
      default: 'WhatsUserbot',
      transformer: (input) => chalk.magenta(input),
    },
    {
      type: 'input',
      name: 'prefix',
      message: `${icons.fire} Command prefix:`,
      default: '.',
      validate: (input) => {
        if (!input) return 'Prefix is required';
        if (input.length > 3) return 'Prefix should be 1-3 characters';
        return true;
      },
      transformer: (input) => chalk.yellow(input),
    },
    {
      type: 'input',
      name: 'sudoUsers',
      message: `${icons.shield} Sudo users (comma-separated numbers, leave empty for none):`,
      default: '',
      transformer: (input) => chalk.cyan(input),
    },
    {
      type: 'list',
      name: 'rateLimit',
      message: `${icons.lock} Anti-ban protection level:`,
      choices: [
        { name: `${chalk.green('Low')} - Fast responses (may risk ban)`, value: 500 },
        { name: `${chalk.yellow('Medium')} - Balanced (recommended)`, value: 1500 },
        { name: `${chalk.red('High')} - Very safe (slower responses)`, value: 3000 },
      ],
      default: 1,
    },
    {
      type: 'list',
      name: 'logLevel',
      message: `${icons.info} Logging level:`,
      choices: [
        { name: 'Error only', value: 'error' },
        { name: 'Warnings & Errors', value: 'warn' },
        { name: 'Info (recommended)', value: 'info' },
        { name: 'Debug (verbose)', value: 'debug' },
      ],
      default: 2,
    },
  ]);
  
  return answers;
}

async function createEnvFile(config) {
  const spinner = ora('Creating configuration file...').start();
  await sleep(300);
  
  const envContent = `# ═══════════════════════════════════════════════════════════════
#  WHATS USERBOT CONFIGURATION
#  Generated by Setup Wizard on ${new Date().toLocaleString()}
# ═══════════════════════════════════════════════════════════════

# Your WhatsApp Number (with country code, no + or spaces)
OWNER_NUMBER=${config.ownerNumber}

# Bot Name (shown in .alive and .info commands)
BOT_NAME=${config.botName}

# Command Prefix
PREFIX=${config.prefix}

# ═══════════════════════════════════════════════════════════════
#  SECURITY & PERMISSIONS
# ═══════════════════════════════════════════════════════════════

# Sudo users who can use owner commands (comma-separated numbers)
SUDO_USERS=${config.sudoUsers}

# ═══════════════════════════════════════════════════════════════
#  RATE LIMITING (Anti-Ban Protection)
# ═══════════════════════════════════════════════════════════════

# Minimum delay between bot messages (in milliseconds)
RATE_LIMIT_DELAY=${config.rateLimit}

# Maximum messages per minute (0 = unlimited)
MAX_MESSAGES_PER_MINUTE=30

# ═══════════════════════════════════════════════════════════════
#  LOGGING
# ═══════════════════════════════════════════════════════════════

# Log level: error, warn, info, debug
LOG_LEVEL=${config.logLevel}

# ═══════════════════════════════════════════════════════════════
#  DATABASE
# ═══════════════════════════════════════════════════════════════

# Database path (SQLite)
DATABASE_PATH=./data/userbot.db
`;

  await fs.writeFile(path.join(__dirname, '.env'), envContent);
  spinner.succeed(chalk.green(`Configuration saved to .env ${icons.check}`));
  return true;
}

async function showFinalInstructions(config) {
  printSection('Setup Complete!', icons.rocket);
  
  console.log(successGradient(`
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                    ${icons.sparkles} WHATS USERBOT IS READY! ${icons.sparkles}                          ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
`));

  console.log(chalk.bold.white('\n📋 Configuration Summary:\n'));
  console.log(`   ${chalk.dim('Owner Number:')}  ${chalk.cyan(config.ownerNumber)}`);
  console.log(`   ${chalk.dim('Bot Name:')}      ${chalk.magenta(config.botName)}`);
  console.log(`   ${chalk.dim('Prefix:')}        ${chalk.yellow(config.prefix)}`);
  console.log(`   ${chalk.dim('Rate Limit:')}    ${chalk.green(config.rateLimit + 'ms')}`);
  
  console.log(chalk.bold.white('\n🚀 To start your userbot:\n'));
  console.log(chalk.bgGreen.black('   npm start   '));
  
  console.log(chalk.bold.white('\n📱 First Time Setup:\n'));
  console.log(`   ${chalk.dim('1.')} Run ${chalk.cyan('npm start')}`);
  console.log(`   ${chalk.dim('2.')} Scan the QR code with WhatsApp`);
  console.log(`   ${chalk.dim('3.')} Send ${chalk.yellow(config.prefix + 'alive')} to test!`);
  
  console.log(chalk.bold.white('\n🔧 Available Commands:\n'));
  console.log(`   ${chalk.yellow(config.prefix + 'help')}     ${chalk.dim('- Show all commands')}`);
  console.log(`   ${chalk.yellow(config.prefix + 'alive')}    ${chalk.dim('- Check if bot is running')}`);
  console.log(`   ${chalk.yellow(config.prefix + 'ping')}     ${chalk.dim('- Check response time')}`);
  console.log(`   ${chalk.yellow(config.prefix + 'info')}     ${chalk.dim('- Bot information')}`);
  console.log(`   ${chalk.yellow(config.prefix + 'sticker')} ${chalk.dim('- Convert image to sticker')}`);
  
  console.log(chalk.dim('\n─'.repeat(60)));
  console.log(chalk.dim(`\n${icons.info} Need help? Check the docs/PLUGINS.md for plugin development`));
  console.log(chalk.dim(`${icons.shield} Only you (${config.ownerNumber}) can execute commands\n`));
}

async function askToStart() {
  const { startNow } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'startNow',
      message: `${icons.rocket} Would you like to start the bot now?`,
      default: true,
    },
  ]);
  
  return startNow;
}

// ═══════════════════════════════════════════════════════════════
// MAIN SETUP FLOW
// ═══════════════════════════════════════════════════════════════

async function main() {
  try {
    clearScreen();
    printBanner();
    
    console.log(chalk.dim('Welcome! This wizard will help you set up your WhatsApp userbot.\n'));
    
    // Pre-flight checks
    printSection('Pre-flight Checks', icons.gear);
    await checkNodeVersion();
    await checkChromium();
    
    // Create directories
    await createDirectories();
    
    // Install dependencies
    await installDependencies();
    
    // Configure bot
    const config = await configureBot();
    
    // Create .env file
    await createEnvFile(config);
    
    // Show final instructions
    await showFinalInstructions(config);
    
    // Ask to start
    const startNow = await askToStart();
    
    if (startNow) {
      console.log(chalk.cyan('\n🚀 Starting WhatsApp Userbot...\n'));
      console.log(chalk.dim('─'.repeat(60)));
      
      // Start the bot
      const bot = spawn('npm', ['start'], {
        cwd: __dirname,
        stdio: 'inherit',
      });
      
      bot.on('close', (code) => {
        console.log(chalk.yellow(`\nBot exited with code ${code}`));
        process.exit(code);
      });
    } else {
      console.log(chalk.cyan(`\n${icons.info} Run ${chalk.bold('npm start')} when you're ready!\n`));
    }
    
  } catch (error) {
    printError(`Setup failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Run setup
main();
