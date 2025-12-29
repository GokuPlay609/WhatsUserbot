/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                          FUN PLUGIN                                       ║
 * ║                    Fun and entertainment commands                         ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config } from '../core/config.js';

// Jokes database
const jokes = [
    "Why do programmers prefer dark mode? Because light attracts bugs!",
    "Why do Java developers wear glasses? Because they don't C#!",
    "A SQL query walks into a bar, walks up to two tables and asks 'Can I join you?'",
    "How many programmers does it take to change a light bulb? None, that's a hardware problem!",
    "Why do programmers always mix up Halloween and Christmas? Because Oct 31 = Dec 25!",
    "There are only 10 types of people in the world: those who understand binary and those who don't.",
    "A programmer's wife tells him: 'Go to the store and get a loaf of bread. If they have eggs, get a dozen.' He comes home with 12 loaves of bread.",
    "Why was the JavaScript developer sad? Because he didn't Node how to Express himself!",
    "I would tell you a UDP joke, but you might not get it.",
    "Why do Python programmers have low self-esteem? Because they're constantly comparing themselves to None.",
];

// Quotes database
const quotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Innovation distinguishes between a leader and a follower. - Steve Jobs",
    "Stay hungry, stay foolish. - Steve Jobs",
    "Code is like humor. When you have to explain it, it's bad. - Cory House",
    "First, solve the problem. Then, write the code. - John Johnson",
    "Experience is the name everyone gives to their mistakes. - Oscar Wilde",
    "The best error message is the one that never shows up. - Thomas Fuchs",
    "Simplicity is the soul of efficiency. - Austin Freeman",
    "Make it work, make it right, make it fast. - Kent Beck",
    "Programs must be written for people to read, and only incidentally for machines to execute. - Harold Abelson",
];

const eightBall = [
    "It is certain.",
    "It is decidedly so.",
    "Without a doubt.",
    "Yes - definitely.",
    "You may rely on it.",
    "As I see it, yes.",
    "Most likely.",
    "Outlook good.",
    "Yes.",
    "Signs point to yes.",
    "Reply hazy, try again.",
    "Ask again later.",
    "Better not tell you now.",
    "Cannot predict now.",
    "Concentrate and ask again.",
    "Don't count on it.",
    "My reply is no.",
    "My sources say no.",
    "Outlook not so good.",
    "Very doubtful.",
];

// ASCII Art Font - Block Style (5 lines tall)
const asciiFont = {
    'A': ['  █  ', ' █ █ ', '█████', '█   █', '█   █'],
    'B': ['████ ', '█   █', '████ ', '█   █', '████ '],
    'C': [' ████', '█    ', '█    ', '█    ', ' ████'],
    'D': ['████ ', '█   █', '█   █', '█   █', '████ '],
    'E': ['█████', '█    ', '████ ', '█    ', '█████'],
    'F': ['█████', '█    ', '████ ', '█    ', '█    '],
    'G': [' ████', '█    ', '█  ██', '█   █', ' ████'],
    'H': ['█   █', '█   █', '█████', '█   █', '█   █'],
    'I': ['█████', '  █  ', '  █  ', '  █  ', '█████'],
    'J': ['█████', '   █ ', '   █ ', '█  █ ', ' ██  '],
    'K': ['█   █', '█  █ ', '███  ', '█  █ ', '█   █'],
    'L': ['█    ', '█    ', '█    ', '█    ', '█████'],
    'M': ['█   █', '██ ██', '█ █ █', '█   █', '█   █'],
    'N': ['█   █', '██  █', '█ █ █', '█  ██', '█   █'],
    'O': [' ███ ', '█   █', '█   █', '█   █', ' ███ '],
    'P': ['████ ', '█   █', '████ ', '█    ', '█    '],
    'Q': [' ███ ', '█   █', '█   █', '█  █ ', ' ██ █'],
    'R': ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
    'S': [' ████', '█    ', ' ███ ', '    █', '████ '],
    'T': ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
    'U': ['█   █', '█   █', '█   █', '█   █', ' ███ '],
    'V': ['█   █', '█   █', '█   █', ' █ █ ', '  █  '],
    'W': ['█   █', '█   █', '█ █ █', '██ ██', '█   █'],
    'X': ['█   █', ' █ █ ', '  █  ', ' █ █ ', '█   █'],
    'Y': ['█   █', ' █ █ ', '  █  ', '  █  ', '  █  '],
    'Z': ['█████', '   █ ', '  █  ', ' █   ', '█████'],
    '0': [' ███ ', '█  ██', '█ █ █', '██  █', ' ███ '],
    '1': ['  █  ', ' ██  ', '  █  ', '  █  ', '█████'],
    '2': [' ███ ', '█   █', '  ██ ', ' █   ', '█████'],
    '3': ['████ ', '    █', ' ███ ', '    █', '████ '],
    '4': ['█   █', '█   █', '█████', '    █', '    █'],
    '5': ['█████', '█    ', '████ ', '    █', '████ '],
    '6': [' ████', '█    ', '████ ', '█   █', ' ███ '],
    '7': ['█████', '    █', '   █ ', '  █  ', '  █  '],
    '8': [' ███ ', '█   █', ' ███ ', '█   █', ' ███ '],
    '9': [' ███ ', '█   █', ' ████', '    █', '████ '],
    ' ': ['     ', '     ', '     ', '     ', '     '],
    '!': ['  █  ', '  █  ', '  █  ', '     ', '  █  '],
    '?': [' ███ ', '█   █', '  ██ ', '     ', '  █  '],
    '.': ['     ', '     ', '     ', '     ', '  █  '],
    ',': ['     ', '     ', '     ', '  █  ', ' █   '],
    '-': ['     ', '     ', '████ ', '     ', '     '],
    '_': ['     ', '     ', '     ', '     ', '█████'],
    '+': ['     ', '  █  ', '█████', '  █  ', '     '],
    '=': ['     ', '█████', '     ', '█████', '     '],
    '@': [' ███ ', '█ ███', '█ █ █', '█ ██ ', ' ███ '],
    '#': [' █ █ ', '█████', ' █ █ ', '█████', ' █ █ '],
    '$': [' ████', '█ █  ', ' ███ ', '  █ █', '████ '],
    '%': ['█   █', '   █ ', '  █  ', ' █   ', '█   █'],
    '&': [' ██  ', '█  █ ', ' ██ █', '█  █ ', ' ██ █'],
    '*': ['█ █ █', ' ███ ', '█████', ' ███ ', '█ █ █'],
    '(': ['  █  ', ' █   ', ' █   ', ' █   ', '  █  '],
    ')': ['  █  ', '   █ ', '   █ ', '   █ ', '  █  '],
    '/': ['    █', '   █ ', '  █  ', ' █   ', '█    '],
    ':': ['     ', '  █  ', '     ', '  █  ', '     '],
    ';': ['     ', '  █  ', '     ', '  █  ', ' █   '],
    '<': ['   █ ', '  █  ', ' █   ', '  █  ', '   █ '],
    '>': [' █   ', '  █  ', '   █ ', '  █  ', ' █   '],
    "'": ['  █  ', '  █  ', '     ', '     ', '     '],
    '"': [' █ █ ', ' █ █ ', '     ', '     ', '     '],
};

/**
 * Convert text to fancy Unicode styles
 */
function convertText(text, style) {
    const charMaps = {
        bold: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭',
            targetLower: '𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇',
            targetNums: '𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵',
        },
        italic: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            targetUpper: '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡',
            targetLower: '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻',
        },
        mono: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉',
            targetLower: '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣',
            targetNums: '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿',
        },
        double: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ',
            targetLower: '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫',
            targetNums: '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡',
        },
        script: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            targetUpper: '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵',
            targetLower: '𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏',
        },
        fraktur: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            targetUpper: '𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ',
            targetLower: '𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷',
        },
        circle: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: 'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ',
            targetLower: 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ',
            targetNums: '⓪①②③④⑤⑥⑦⑧⑨',
        },
        square: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            targetUpper: '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
            targetLower: '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
        },
        bubble: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩',
            targetLower: '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩',
            targetNums: '⓿❶❷❸❹❺❻❼❽❾',
        },
        wide: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: 'ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ',
            targetLower: 'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ',
            targetNums: '０１２３４５６７８９',
        },
        upside: {
            upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lower: 'abcdefghijklmnopqrstuvwxyz',
            nums: '0123456789',
            targetUpper: '∀ᗺƆᗡƎℲ⅁HIſʞ˥WNOԀΌᴚS⊥∩ΛMX⅄Z',
            targetLower: 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz',
            targetNums: '0ƖᄅƐㄣϛ9ㄥ86',
        },
    };

    const map = charMaps[style];
    if (!map) return text;

    let result = '';

    // For upside down, reverse the text
    const processText = style === 'upside' ? text.split('').reverse().join('') : text;

    for (const char of processText) {
        // Check uppercase
        const upperIdx = map.upper?.indexOf(char);
        if (upperIdx !== undefined && upperIdx >= 0 && map.targetUpper) {
            result += [...map.targetUpper][upperIdx];
            continue;
        }

        // Check lowercase
        const lowerIdx = map.lower?.indexOf(char);
        if (lowerIdx !== undefined && lowerIdx >= 0 && map.targetLower) {
            result += [...map.targetLower][lowerIdx];
            continue;
        }

        // Check numbers
        const numIdx = map.nums?.indexOf(char);
        if (numIdx !== undefined && numIdx >= 0 && map.targetNums) {
            result += [...map.targetNums][numIdx];
            continue;
        }

        // Keep original character
        result += char;
    }

    return result;
}

export default {
    name: 'fun',
    description: 'Fun and entertainment commands',

    commands: [
        {
            name: 'ascii',
            description: 'Convert text to fancy styles',
            usage: '.ascii <text> or .ascii <style> <text>',
            aliases: ['art', 'fancy', 'font'],
            ownerOnly: true,

            async handler({ args, argsText, reply, react }) {
                if (!argsText) {
                    await reply(`❌ Usage: \`.ascii <text>\` or \`.ascii <style> <text>\`

*Available styles:*
• bold, italic, mono
• double, script, fraktur
• circle, square, bubble
• wide, upside`);
                    return;
                }

                await react('🎨');

                // Check if first arg is a style
                const styles = ['bold', 'italic', 'mono', 'double', 'script', 'fraktur', 'circle', 'square', 'bubble', 'wide', 'upside'];
                let style = 'bold';
                let text = argsText;

                if (styles.includes(args[0]?.toLowerCase())) {
                    style = args[0].toLowerCase();
                    text = argsText.slice(style.length).trim();
                }

                if (!text) {
                    await reply('❌ Please provide text to convert');
                    return;
                }

                const converted = convertText(text, style);
                await reply(converted);
            },
        },

        {
            name: 'joke',
            description: 'Get a random programming joke',
            usage: '.joke',
            aliases: ['j'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('😂');
                const joke = jokes[Math.floor(Math.random() * jokes.length)];
                await reply(`😂 *Random Joke:*\n\n${joke}`);
            },
        },

        {
            name: 'quote',
            description: 'Get an inspirational quote',
            usage: '.quote',
            aliases: ['q', 'inspire'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('💭');
                const quote = quotes[Math.floor(Math.random() * quotes.length)];
                await reply(`💭 *Quote:*\n\n_${quote}_`);
            },
        },

        {
            name: 'flip',
            description: 'Flip a coin',
            usage: '.flip',
            aliases: ['coin', 'coinflip'],
            ownerOnly: true,

            async handler({ reply, react }) {
                await react('🪙');

                const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
                const emoji = result === 'Heads' ? '👑' : '🦅';

                await reply(`🪙 *Coin Flip:* ${emoji} ${result}!`);
            },
        },

        {
            name: 'roll',
            description: 'Roll dice',
            usage: '.roll [max] or .roll [count]d[sides]',
            aliases: ['dice', 'r'],
            ownerOnly: true,

            async handler({ args, reply, react }) {
                await react('🎲');

                let result;

                if (args[0] && args[0].includes('d')) {
                    // Parse NdM format (e.g., 2d6)
                    const [countStr, sidesStr] = args[0].toLowerCase().split('d');
                    const count = parseInt(countStr) || 1;
                    const sides = parseInt(sidesStr) || 6;

                    if (count < 1 || count > 100 || sides < 2 || sides > 1000) {
                        await reply('❌ Invalid dice. Use 1-100 dice with 2-1000 sides.');
                        return;
                    }

                    const rolls = [];
                    for (let i = 0; i < count; i++) {
                        rolls.push(Math.floor(Math.random() * sides) + 1);
                    }

                    const total = rolls.reduce((a, b) => a + b, 0);
                    result = `🎲 *${count}d${sides}:* ${rolls.join(', ')}\n📊 *Total:* ${total}`;
                } else {
                    // Simple roll
                    const max = parseInt(args[0]) || 6;
                    const roll = Math.floor(Math.random() * max) + 1;
                    result = `🎲 *Roll (1-${max}):* ${roll}`;
                }

                await reply(result);
            },
        },

        {
            name: '8ball',
            description: 'Ask the magic 8-ball a question',
            usage: '.8ball <question>',
            aliases: ['eightball', 'ask'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please ask a question!');
                    return;
                }

                await react('🎱');

                const answer = eightBall[Math.floor(Math.random() * eightBall.length)];

                await reply(`🎱 *Magic 8-Ball*\n\n❓ *Question:* ${argsText}\n\n🔮 *Answer:* ${answer}`);
            },
        },

        {
            name: 'choose',
            description: 'Choose between options',
            usage: '.choose <option1> | <option2> | ...',
            aliases: ['pick', 'random'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide options separated by |');
                    return;
                }

                const options = argsText.split('|').map(o => o.trim()).filter(o => o);

                if (options.length < 2) {
                    await reply('❌ Please provide at least 2 options separated by |');
                    return;
                }

                await react('🤔');

                const choice = options[Math.floor(Math.random() * options.length)];

                await reply(`🎯 *Choice:*\n\n📋 Options: ${options.join(', ')}\n\n✅ I choose: *${choice}*`);
            },
        },

        {
            name: 'rate',
            description: 'Rate something out of 10',
            usage: '.rate <something>',
            aliases: ['score'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please tell me what to rate!');
                    return;
                }

                await react('⭐');

                const rating = Math.floor(Math.random() * 11);
                const stars = '⭐'.repeat(rating) + '☆'.repeat(10 - rating);

                await reply(`⭐ *Rating:*\n\n📝 ${argsText}\n\n${stars}\n*Score:* ${rating}/10`);
            },
        },

        {
            name: 'reverse',
            description: 'Reverse text',
            usage: '.reverse <text>',
            aliases: ['rev'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide text to reverse');
                    return;
                }

                await react('🔄');

                const reversed = argsText.split('').reverse().join('');
                await reply(`🔄 *Reversed:*\n\n${reversed}`);
            },
        },

        {
            name: 'mock',
            description: 'Convert text to mocking spongebob case',
            usage: '.mock <text>',
            aliases: ['spongebob'],
            ownerOnly: true,

            async handler({ argsText, reply, react }) {
                if (!argsText) {
                    await reply('❌ Please provide text to mock');
                    return;
                }

                await react('🧽');

                const mocked = argsText
                    .split('')
                    .map((char, i) => i % 2 === 0 ? char.toLowerCase() : char.toUpperCase())
                    .join('');

                await reply(`🧽 ${mocked}`);
            },
        },

        {
            name: 'ship',
            description: 'Calculate love compatibility',
            usage: '.ship @user1 @user2',
            aliases: ['love', 'match'],
            ownerOnly: true,

            async handler({ message, argsText, reply, react }) {
                const mentions = await message.getMentions();

                if (mentions.length < 2) {
                    await reply('❌ Please mention two users to ship');
                    return;
                }

                await react('💕');

                // Generate deterministic but seemingly random percentage
                const name1 = mentions[0].id.user;
                const name2 = mentions[1].id.user;
                const combined = name1 < name2 ? name1 + name2 : name2 + name1;
                let hash = 0;
                for (let i = 0; i < combined.length; i++) {
                    hash = ((hash << 5) - hash) + combined.charCodeAt(i);
                    hash = hash & hash;
                }
                const percentage = Math.abs(hash % 101);

                // Generate love bar
                const filled = Math.floor(percentage / 10);
                const bar = '❤️'.repeat(filled) + '🖤'.repeat(10 - filled);

                // Get comment based on percentage
                let comment;
                if (percentage < 20) comment = 'Yikes... maybe just stay friends 😬';
                else if (percentage < 40) comment = 'There might be potential... 🤔';
                else if (percentage < 60) comment = 'Not bad! Could work out 😊';
                else if (percentage < 80) comment = 'Great match! ❤️';
                else if (percentage < 95) comment = 'Amazing compatibility! 💕';
                else comment = 'SOULMATES! 💘';

                await reply(`💕 *Love Calculator*\n\n@${name1} 💗 @${name2}\n\n${bar}\n\n*${percentage}%* compatibility!\n\n${comment}`);
            },
        },
    ],
};
