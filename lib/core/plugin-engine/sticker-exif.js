/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Creator      : YannRzy Tech
 * Owner        : ImYanXian
 * Recode       : (Your Name)
 *
 * Developer Channels:
 * • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
 *
 * Info Update Kaguya Channels:
 * • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
 *
 * License      : Proprietary (lihat LICENSE)
 * Copyright © YannRzy Tech 2026
 * All Rights Reserved.
 *
 * Dilarang menghapus credit, menjual ulang, atau menyebarkan
 * script ini tanpa izin tertulis dari YannRzy Tech.
 **/

import path from 'path'
import fs from 'fs'
import crypto from 'crypto'
import ffmpeg from 'fluent-ffmpeg'
import axios from 'axios'


let webpmux;

export async function initWebpmux() {
    if (!webpmux) {
        try {
            const mod = await import('node-webpmux');
            webpmux = mod.default || mod;
        } catch (e) {
            console.error('[EXIF] Failed to load node-webpmux:', e.message);
        }
    }
    return webpmux;
}

export function getTempDir() {
    const tmpDir = path.join(process.cwd(), 'database', 'tmp');
    if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
    }
    return tmpDir;
}

export const DEFAULT_METADATA = {
    packname: 'Bot',
    author: 'Bot',
    packId: 'com.bot.sticker',
    emojis: ['🤖']
};

export function createExif(options = {}) {
    const packname = options.packname ?? DEFAULT_METADATA.packname;
    const author = options.author ?? DEFAULT_METADATA.author;
    const packId = options.packId ?? DEFAULT_METADATA.packId;
    const emojis = options.emojis ?? DEFAULT_METADATA.emojis;

    const json = {
        'sticker-pack-id': packId,
        'sticker-pack-name': packname,
        'sticker-pack-publisher': author,
        'emojis': emojis,
        'is-avatar-sticker': 0,
        'android-app-store-link': '',
        'ios-app-store-link': ''
    };

    let exifAttr = Buffer.from([
        0x49, 0x49, 0x2A, 0x00,
        0x08, 0x00, 0x00, 0x00,
        0x01, 0x00, 0x41, 0x57,
        0x07, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x16, 0x00,
        0x00, 0x00
    ]);

    let jsonBuffer = Buffer.from(JSON.stringify(json), 'utf8');
    let exif = Buffer.concat([exifAttr, jsonBuffer]);

    exif.writeUIntLE(jsonBuffer.length, 14, 4);

    return exif;
}

export function imageToWebpFFmpeg(buffer) {
    return new Promise((resolve, reject) => {
        const tmpDir = getTempDir();
        const inputPath = path.join(tmpDir, `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.png`);
        const outputPath = path.join(tmpDir, `sticker_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webp`);

        fs.writeFileSync(inputPath, buffer);

        ffmpeg(inputPath)
            .outputOptions([
                '-vcodec', 'libwebp',
                '-vf', "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,setsar=1",
                '-loop', '0',
                '-preset', 'default',
                '-an',
                '-vsync', '0',
                '-quality', '80'
            ])
            .toFormat('webp')
            .on('end', () => {
                try {
                    const webpBuffer = fs.readFileSync(outputPath);
                    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                    resolve(webpBuffer);
                } catch (err) {
                    reject(err);
                }
            })
            .on('error', (err) => {
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                reject(err);
            })
            .save(outputPath);
    });
}

export function videoToWebpFFmpeg(buffer, options = {}) {
    return new Promise((resolve, reject) => {
        const tmpDir = getTempDir();
        const isGif = buffer.slice(0, 4).toString("hex") === "47494638";
        const ext = isGif ? "gif" : "mp4";
        const inputPath = path.join(tmpDir, `vid_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`);
        const outputPath = path.join(tmpDir, `animated_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webp`);

        fs.writeFileSync(inputPath, buffer);

        const duration = options.duration || 5;
        const fps = options.fps || 15;

        ffmpeg(inputPath)
            .inputOptions(['-y'])
            .outputOptions([
                '-vcodec', 'libwebp',
                '-vf', `fps=${fps},scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,setsar=1`,
                '-loop', '0',
                '-ss', '0',
                '-t', String(duration),
                '-preset', 'default',
                '-an',
                '-vsync', '0'
            ])
            .toFormat('webp')
            .on('end', () => {
                try {
                    const webpBuffer = fs.readFileSync(outputPath);
                    if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                    if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                    resolve(webpBuffer);
                } catch (err) {
                    reject(err);
                }
            })
            .on('error', (err) => {
                if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
                reject(err);
            })
            .save(outputPath);
    });
}

export async function addExifToWebp(webpBuffer, options = {}) {
    await initWebpmux();

    if (!webpmux) {
        return addExifToWebpFallback(webpBuffer, options);
    }

    try {
        const exif = createExif(options);
        const img = new webpmux.Image();

        await img.load(webpBuffer);
        img.exif = exif;

        return await img.save(null);
    } catch (error) {
        console.error('[EXIF] webpmux error:', error.message);
        return addExifToWebpFallback(webpBuffer, options);
    }
}

export async function createStickerFromImage(imageBuffer, options = {}) {
    const isWebp = imageBuffer.slice(0, 4).toString("hex") === "52494646";
    const webpBuffer = isWebp ? imageBuffer : await imageToWebpFFmpeg(imageBuffer);
    return await addExifToWebp(webpBuffer, options);
}

export async function createStickerFromVideo(videoBuffer, options = {}) {
    const isWebp = videoBuffer.slice(0, 4).toString("hex") === "52494646";
    let webpBuffer;

    if (isWebp) {
        webpBuffer = videoBuffer;
    } else {
        webpBuffer = await videoToWebpFFmpeg(videoBuffer, {
            duration: options.duration || 5,
            fps: options.fps || 15
        });
    }
    return await addExifToWebp(webpBuffer, {
        packname: options.packname,
        author: options.author,
        emojis: options.emojis
    });
}

export function addExifToWebpFallback(webpBuffer, options = {}) {
    const exif = createExif(options);
    const hasExif = webpBuffer.indexOf(Buffer.from('EXIF')) !== -1;

    if (hasExif) {
        return replaceExifInWebp(webpBuffer, exif);
    }
    const riffHeader = webpBuffer.slice(0, 4);
    const webpSignature = webpBuffer.slice(8, 12);
    const webpData = webpBuffer.slice(12);
    const exifChunkId = Buffer.from('EXIF');
    const exifSize = Buffer.alloc(4);
    exifSize.writeUInt32LE(exif.length);

    const exifChunk = Buffer.concat([exifChunkId, exifSize, exif]);
    const padding = exif.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0);
    const newWebpData = Buffer.concat([webpData, exifChunk, padding]);
    const newFileSize = Buffer.alloc(4);
    newFileSize.writeUInt32LE(4 + newWebpData.length);

    return Buffer.concat([riffHeader, newFileSize, webpSignature, newWebpData]);
}

export function replaceExifInWebp(webpBuffer, newExif) {
    const exifIndex = webpBuffer.indexOf(Buffer.from('EXIF'));

    if (exifIndex === -1) {
        return addExifToWebpFallback(webpBuffer, {});
    }

    const oldExifSize = webpBuffer.readUInt32LE(exifIndex + 4);
    const padding = oldExifSize % 2 === 1 ? 1 : 0;

    const beforeExif = webpBuffer.slice(0, exifIndex);
    const afterExif = webpBuffer.slice(exifIndex + 8 + oldExifSize + padding);

    const exifChunkId = Buffer.from('EXIF');
    const exifSize = Buffer.alloc(4);
    exifSize.writeUInt32LE(newExif.length);

    const newPadding = newExif.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0);

    const newWebp = Buffer.concat([beforeExif, exifChunkId, exifSize, newExif, newPadding, afterExif]);

    const newFileSize = newWebp.length - 8;
    newWebp.writeUInt32LE(newFileSize, 4);

    return newWebp;
}

export function readExifFromWebp(webpBuffer) {
    const exifIndex = webpBuffer.indexOf(Buffer.from('EXIF'));

    if (exifIndex === -1) {
        return null;
    }

    const exifSize = webpBuffer.readUInt32LE(exifIndex + 4);
    const exifData = webpBuffer.slice(exifIndex + 8, exifIndex + 8 + exifSize);

    try {
        const jsonStart = 22;
        const jsonData = exifData.slice(jsonStart);
        return JSON.parse(jsonData.toString('utf8'));
    } catch {
        return null;
    }
}

export function isValidWebp(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return false;
    }

    const riff = buffer.slice(0, 4).toString('ascii');
    const webp = buffer.slice(8, 12).toString('ascii');

    return riff === 'RIFF' && webp === 'WEBP';
}

export async function isAnimatedWebp(buffer) {
    if (!isValidWebp(buffer)) {
        return false;
    }

    return buffer.indexOf(Buffer.from('ANIM')) !== -1 ||
           buffer.indexOf(Buffer.from('ANMF')) !== -1;
}

export function getWebpDimensions(buffer) {
    if (!isValidWebp(buffer)) {
        return null;
    }

    try {
        const vp8Index = buffer.indexOf(Buffer.from('VP8 '));
        if (vp8Index !== -1) {
            const width = buffer.readUInt16LE(vp8Index + 14) & 0x3FFF;
            const height = buffer.readUInt16LE(vp8Index + 16) & 0x3FFF;
            return { width, height };
        }
        const vp8lIndex = buffer.indexOf(Buffer.from('VP8L'));
        if (vp8lIndex !== -1) {
            const bits = buffer.readUInt32LE(vp8lIndex + 9);
            const width = (bits & 0x3FFF) + 1;
            const height = ((bits >> 14) & 0x3FFF) + 1;
            return { width, height };
        }
        const vp8xIndex = buffer.indexOf(Buffer.from('VP8X'));
        if (vp8xIndex !== -1) {
            const width = (buffer.readUIntLE(vp8xIndex + 12, 3) + 1);
            const height = (buffer.readUIntLE(vp8xIndex + 15, 3) + 1);
            return { width, height };
        }

        return null;
    } catch {
        return null;
    }
}

export function generateStickerId() {
    return `sticker_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

export function cleanTempFiles(maxAge = 3600000) {
    const tmpDir = path.join(process.cwd(), 'database', 'tmp');

    if (!fs.existsSync(tmpDir)) {
        return;
    }

    const now = Date.now();
    const files = fs.readdirSync(tmpDir);

    for (const file of files) {
        if (file.startsWith('exif_') || file.startsWith('input_') ||
            file.startsWith('output_') || file.startsWith('img_') ||
            file.startsWith('vid_') || file.startsWith('sticker_') ||
            file.startsWith('animated_')) {
            const filePath = path.join(tmpDir, file);
            try {
                const stat = fs.statSync(filePath);
                if (now - stat.mtimeMs > maxAge) {
                    fs.unlinkSync(filePath);
                }
            } catch {
            }
        }
    }
}

export const PRESETS = {
    default: {
        packname: 'Bot',
        author: 'Bot',
        emojis: ['🤖']
    },
    meme: {
        packname: 'Meme Pack',
        author: 'Bot',
        emojis: ['😂', '🤣']
    },
    love: {
        packname: 'Love Pack',
        author: 'Bot',
        emojis: ['❤️', '💕', '💖']
    },
    sad: {
        packname: 'Sad Pack',
        author: 'Bot',
        emojis: ['😢', '😭', '💔']
    },
    angry: {
        packname: 'Angry Pack',
        author: 'Bot',
        emojis: ['😠', '😡', '💢']
    }
};

let _sharp = null
export async function getSharp() {
    if (!_sharp) _sharp = (await import('sharp')).default
    return _sharp
}

const hex = (buf, n) => buf.slice(0, n).toString('hex')
const isWebpBuf = (buf) => hex(buf, 4) === '52494646'

export async function downloadBuffer(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 60000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    })
    return Buffer.from(res.data)
}

export async function resolveInput(input) {
    if (Buffer.isBuffer(input)) return input
    if (typeof input === 'string') {
        if (/^https?:\/\//.test(input)) return downloadBuffer(input)
        if (fs.existsSync(input)) return fs.readFileSync(input)
    }
    if (input?.url && /^https?:\/\//.test(input.url)) return downloadBuffer(input.url)
    throw new Error('Input harus berupa Buffer, URL, atau path file')
}

export async function imageToWebp(buffer) {
    try {
        const sharp = await getSharp()
        return await sharp(buffer)
            .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .webp({ quality: 80 })
            .toBuffer()
    } catch (e) {
        throw new Error('Gagal konversi gambar ke webp: ' + e.message)
    }
}

export function videoToWebp(buffer) {
    return new Promise((resolve, reject) => {
        if (!buffer || buffer.length < 1000) return reject(new Error('Buffer video tidak valid'))

        const dir = getTempDir()
        const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
        const ext = hex(buffer, 4) === '47494638' ? 'gif' : 'mp4'
        const input = path.join(dir, `in_${stamp}.${ext}`)
        const output = path.join(dir, `out_${stamp}.webp`)
        fs.writeFileSync(input, buffer)

        const cleanup = () => {
            for (const f of [input, output]) {
                try { if (fs.existsSync(f)) fs.unlinkSync(f) } catch {}
            }
        }
        const timer = setTimeout(() => {
            cleanup()
            reject(new Error('Konversi video timeout'))
        }, 60000)

        ffmpeg(input)
            .inputOptions(['-y', '-t', '6'])
            .outputOptions([
                '-vcodec', 'libwebp',
                '-vf', "fps=12,scale='min(512,iw)':'min(512,ih)':force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,setsar=1",
                '-loop', '0',
                '-preset', 'default',
                '-an',
                '-vsync', '0',
                '-q:v', '50'
            ])
            .toFormat('webp')
            .on('end', () => {
                clearTimeout(timer)
                try {
                    if (!fs.existsSync(output) || fs.statSync(output).size < 100) {
                        cleanup()
                        return reject(new Error('Hasil konversi kosong'))
                    }
                    const out = fs.readFileSync(output)
                    cleanup()
                    resolve(out)
                } catch (e) {
                    cleanup()
                    reject(e)
                }
            })
            .on('error', (e) => {
                clearTimeout(timer)
                cleanup()
                reject(new Error('FFmpeg error: ' + e.message))
            })
            .save(output)
    })
}

export async function withExif(webp, options = {}) {
    try {
        return await addExifToWebp(webp, {
            packname: options.packname ?? DEFAULT_METADATA.packname,
            author: options.author ?? DEFAULT_METADATA.author,
            emojis: options.emojis || DEFAULT_METADATA.emojis
        })
    } catch (e) {
        console.log('[Sticker] EXIF gagal, kirim tanpa exif:', e.message)
        return webp
    }
}

export async function sendImageAsSticker(sock, jid, input, quoted, options = {}) {
    const buffer = await resolveInput(input)
    let webp = isWebpBuf(buffer) ? buffer : await imageToWebp(buffer)
    webp = await withExif(webp, options)
    return sock.sendMessage(jid, { sticker: webp }, { quoted })
}

export async function sendVideoAsSticker(sock, jid, input, quoted, options = {}) {
    const buffer = await resolveInput(input)
    let webp = isWebpBuf(buffer) ? buffer : await videoToWebp(buffer)
    webp = await withExif(webp, options)
    return sock.sendMessage(jid, { sticker: webp }, { quoted })
}

export async function toWebp(buffer) {
    if (isWebpBuf(buffer)) return buffer
    if (hex(buffer, 4) === '47494638') return videoToWebp(buffer)
    try {
        return await imageToWebp(buffer)
    } catch {
        return videoToWebp(buffer)
    }
}
