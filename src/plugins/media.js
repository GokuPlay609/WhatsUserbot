/**
 * ╔═══════════════════════════════════════════════════════════════════════════╗
 * ║                         MEDIA PLUGIN                                      ║
 * ║                   Media manipulation commands                             ║
 * ╚═══════════════════════════════════════════════════════════════════════════╝
 */

import { config } from '../core/config.js';
import pkg from 'whatsapp-web.js';
const { MessageMedia } = pkg;
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

export default {
    name: 'media',
    description: 'Media manipulation commands',

    commands: [
        {
            name: 'sticker',
            description: 'Convert image/video to sticker',
            usage: '.sticker [pack] [author]',
            aliases: ['s', 'stiker'],
            ownerOnly: true,

            async handler({ message, args, reply, react, client }) {
                // Check if message has media or is replying to media
                let mediaMessage = message;

                if (message.hasQuotedMsg) {
                    mediaMessage = await message.getQuotedMessage();
                }

                if (!mediaMessage.hasMedia) {
                    await reply('❌ Please send or reply to an image/video');
                    return;
                }

                await react('⏳');

                try {
                    const media = await mediaMessage.downloadMedia();

                    if (!media) {
                        await reply('❌ Failed to download media');
                        return;
                    }

                    const packName = args[0] || config.botName;
                    const authorName = args[1] || 'WhatsUserbot';

                    // Convert to webp for sticker
                    const buffer = Buffer.from(media.data, 'base64');
                    let stickerBuffer;

                    if (media.mimetype.startsWith('image/')) {
                        // Image to sticker
                        stickerBuffer = await sharp(buffer)
                            .resize(512, 512, {
                                fit: 'contain',
                                background: { r: 0, g: 0, b: 0, alpha: 0 },
                            })
                            .webp({ quality: 80 })
                            .toBuffer();
                    } else if (media.mimetype.startsWith('video/')) {
                        // For video, we'll just reply with guidance
                        // Full video sticker support requires ffmpeg
                        await reply('⚠️ Video stickers require ffmpeg. Sending as regular sticker...');
                        stickerBuffer = buffer;
                    } else {
                        await reply('❌ Unsupported media type');
                        return;
                    }

                    const stickerMedia = new MessageMedia(
                        'image/webp',
                        stickerBuffer.toString('base64'),
                        'sticker.webp'
                    );

                    await client.sendMessage(message.from, stickerMedia, {
                        sendMediaAsSticker: true,
                        stickerName: packName,
                        stickerAuthor: authorName,
                    });

                    await react('✅');
                } catch (error) {
                    await reply(`❌ Error creating sticker: ${error.message}`);
                }
            },
        },

        {
            name: 'toimg',
            description: 'Convert sticker to image',
            usage: '.toimg',
            aliases: ['toimage', 'stickertoimg'],
            ownerOnly: true,

            async handler({ message, reply, react, client }) {
                // Check if replying to sticker
                let mediaMessage = message;

                if (message.hasQuotedMsg) {
                    mediaMessage = await message.getQuotedMessage();
                }

                if (!mediaMessage.hasMedia || mediaMessage.type !== 'sticker') {
                    await reply('❌ Please reply to a sticker');
                    return;
                }

                await react('⏳');

                try {
                    const media = await mediaMessage.downloadMedia();

                    if (!media) {
                        await reply('❌ Failed to download sticker');
                        return;
                    }

                    const buffer = Buffer.from(media.data, 'base64');

                    // Convert webp to png
                    const pngBuffer = await sharp(buffer)
                        .png()
                        .toBuffer();

                    const imageMedia = new MessageMedia(
                        'image/png',
                        pngBuffer.toString('base64'),
                        'image.png'
                    );

                    await client.sendMessage(message.from, imageMedia);
                    await react('✅');
                } catch (error) {
                    await reply(`❌ Error converting sticker: ${error.message}`);
                }
            },
        },

        {
            name: 'resize',
            description: 'Resize an image',
            usage: '.resize <width> [height]',
            aliases: ['rs'],
            ownerOnly: true,

            async handler({ message, args, reply, react, client }) {
                if (args.length < 1) {
                    await reply(`❌ Usage: \`${config.prefix}resize <width> [height]\``);
                    return;
                }

                const width = parseInt(args[0]);
                const height = args[1] ? parseInt(args[1]) : undefined;

                if (isNaN(width) || (height && isNaN(height))) {
                    await reply('❌ Invalid dimensions');
                    return;
                }

                // Check if replying to image
                let mediaMessage = message;

                if (message.hasQuotedMsg) {
                    mediaMessage = await message.getQuotedMessage();
                }

                if (!mediaMessage.hasMedia || !['image'].some(t => mediaMessage.type === t)) {
                    await reply('❌ Please reply to an image');
                    return;
                }

                await react('⏳');

                try {
                    const media = await mediaMessage.downloadMedia();

                    if (!media) {
                        await reply('❌ Failed to download image');
                        return;
                    }

                    const buffer = Buffer.from(media.data, 'base64');

                    const resizedBuffer = await sharp(buffer)
                        .resize(width, height)
                        .toBuffer();

                    const imageMedia = new MessageMedia(
                        media.mimetype,
                        resizedBuffer.toString('base64'),
                        `resized_${width}x${height || 'auto'}.${media.mimetype.split('/')[1]}`
                    );

                    await client.sendMessage(message.from, imageMedia, {
                        caption: `📐 Resized to ${width}x${height || 'auto'}`,
                    });

                    await react('✅');
                } catch (error) {
                    await reply(`❌ Error resizing image: ${error.message}`);
                }
            },
        },

        {
            name: 'flip',
            description: 'Flip image horizontally or vertically',
            usage: '.flip [h/v]',
            aliases: ['mirror'],
            ownerOnly: true,

            async handler({ message, args, reply, react, client }) {
                const direction = args[0]?.toLowerCase() || 'h';

                if (!['h', 'v', 'horizontal', 'vertical'].includes(direction)) {
                    await reply('❌ Use `h` for horizontal or `v` for vertical');
                    return;
                }

                // Check if replying to image
                let mediaMessage = message;

                if (message.hasQuotedMsg) {
                    mediaMessage = await message.getQuotedMessage();
                }

                if (!mediaMessage.hasMedia) {
                    await reply('❌ Please reply to an image');
                    return;
                }

                await react('⏳');

                try {
                    const media = await mediaMessage.downloadMedia();

                    if (!media) {
                        await reply('❌ Failed to download image');
                        return;
                    }

                    const buffer = Buffer.from(media.data, 'base64');

                    let img = sharp(buffer);

                    if (direction === 'h' || direction === 'horizontal') {
                        img = img.flop(); // horizontal flip
                    } else {
                        img = img.flip(); // vertical flip
                    }

                    const flippedBuffer = await img.toBuffer();

                    const imageMedia = new MessageMedia(
                        media.mimetype,
                        flippedBuffer.toString('base64'),
                        `flipped.${media.mimetype.split('/')[1]}`
                    );

                    await client.sendMessage(message.from, imageMedia);
                    await react('✅');
                } catch (error) {
                    await reply(`❌ Error flipping image: ${error.message}`);
                }
            },
        },

        {
            name: 'blur',
            description: 'Apply blur effect to image',
            usage: '.blur [amount]',
            aliases: [],
            ownerOnly: true,

            async handler({ message, args, reply, react, client }) {
                const amount = Math.min(100, Math.max(1, parseInt(args[0]) || 10));

                // Check if replying to image
                let mediaMessage = message;

                if (message.hasQuotedMsg) {
                    mediaMessage = await message.getQuotedMessage();
                }

                if (!mediaMessage.hasMedia) {
                    await reply('❌ Please reply to an image');
                    return;
                }

                await react('⏳');

                try {
                    const media = await mediaMessage.downloadMedia();

                    if (!media) {
                        await reply('❌ Failed to download image');
                        return;
                    }

                    const buffer = Buffer.from(media.data, 'base64');

                    const blurredBuffer = await sharp(buffer)
                        .blur(amount)
                        .toBuffer();

                    const imageMedia = new MessageMedia(
                        media.mimetype,
                        blurredBuffer.toString('base64'),
                        `blurred.${media.mimetype.split('/')[1]}`
                    );

                    await client.sendMessage(message.from, imageMedia);
                    await react('✅');
                } catch (error) {
                    await reply(`❌ Error blurring image: ${error.message}`);
                }
            },
        },
    ],
};
