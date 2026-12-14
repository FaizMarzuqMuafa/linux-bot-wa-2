
import fs from 'node:fs';
import os from 'node:os';
import flPath from 'node:path';
import ffFotoLive from 'fluent-ffmpeg';
const getFFmpegPath = () => globalThis.sharedServices.getFFmpegPath();
import * as baileysNamespace from '@whiskeysockets/baileys';
import { resolveBaileys } from '../../../library/baileysLoader.js';
const baileysDefault = resolveBaileys(baileysNamespace);
const { downloadContentFromMessage, prepareWAMessageMedia, generateWAMessageFromContent } = baileysDefault;

if (typeof ffFotoLive.setFfmpegPath === 'function') ffFotoLive.setFfmpegPath(getFFmpegPath());

const flGetMime = (target) => String(
    target?.mimetype || target?.msg?.mimetype || target?.imageMessage?.mimetype ||
    target?.videoMessage?.mimetype || target?.msg?.imageMessage?.mimetype ||
    target?.msg?.videoMessage?.mimetype || ''
).toLowerCase();

const flRawMessage = (target) => {
    if (!target || typeof target !== 'object') return null;
    const choices = [target.msg, target._rawMessage, target.rawMessage, target.message, target];
    for (const item of choices) {
        if (!item || typeof item !== 'object') continue;
        if (item.imageMessage || item.videoMessage) return item.imageMessage || item.videoMessage;
        if (item.message?.imageMessage || item.message?.videoMessage) return item.message.imageMessage || item.message.videoMessage;
        if (item.mimetype || item.mediaKey || item.url) return item;
    }
    return null;
};

const flDownload = async (target, kind) => {
    if (typeof target?.download === 'function') {
        try {
            const result = await target.download();
            if (Buffer.isBuffer(result) && result.length) return result;
        } catch (error) {
            console.warn('[FOTOLIVE] method download() gagal, mencoba fallback:', error?.message || error);
        }
    }
    const media = flRawMessage(target);
    if (!media) throw new Error('Isi media pesan tidak ditemukan. Coba kirim ulang foto/video asli.');
    const stream = await downloadContentFromMessage(media, kind);
    const chunks = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    const result = Buffer.concat(chunks);
    if (!result.length) throw new Error('Buffer media kosong.');
    return result;
};

const flRunFfmpeg = (builder) => new Promise((resolve, reject) => {
    builder.on('end', resolve).on('error', reject).run();
});

let handler = async (m, { conn }) => {
    const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const flTmpVideo = flPath.join(os.tmpdir(), `lv_video_${stamp}.mp4`);
    const flTmpThumb = flPath.join(os.tmpdir(), `lv_thumb_${stamp}.jpg`);
    const flTmpImage = flPath.join(os.tmpdir(), `lv_input_${stamp}`);

    try {
        const quoted = m?.quoted;
        const quotedMime = flGetMime(quoted);
        const currentMime = flGetMime(m);
        const quotedTypeHint = String(quoted?.mtype || quoted?.type || quoted?.msg?.mtype || '').toLowerCase();

        const quotedLooksMedia = /^(image|video)\//.test(quotedMime) || /image|video/.test(quotedTypeHint) || Boolean(quoted?.imageMessage || quoted?.videoMessage || quoted?.msg?.imageMessage || quoted?.msg?.videoMessage);
        const target = quotedLooksMedia ? quoted : m;
        const mime = flGetMime(target);
        const rawTarget = flRawMessage(target);
        const typeHint = String(target?.mtype || target?.type || target?.msg?.mtype || '').toLowerCase();
        const isImage = mime.startsWith('image/') || typeHint.includes('image') || Boolean(target?.imageMessage || target?.msg?.imageMessage || rawTarget?.imageMessage);
        const isVideo = mime.startsWith('video/') || typeHint.includes('video') || Boolean(target?.videoMessage || target?.msg?.videoMessage || rawTarget?.videoMessage);

        if (!isImage && !isVideo) {
            const hint = `${currentMime} ${quotedMime} ${typeHint}`;
            return m.reply(/image|photo|foto/.test(hint)
                ? '❌ Foto ditemukan tetapi tipe medianya tidak terbaca. Kirim ulang sebagai foto biasa lalu reply .fotolive.'
                : '📸 Kirim foto atau video, lalu reply dengan .fotolive. Kamu juga bisa mengirim media dengan caption .fotolive.');
        }

        const kind = isVideo ? 'video' : 'image';
        const buffer = await flDownload(target, kind);
        let flVideoBuffer;
        let flThumbBuffer;

        if (isImage) {
            const ext = mime.includes('png') ? '.png' : mime.includes('webp') ? '.webp' : mime.includes('gif') ? '.gif' : '.jpg';
            const inputPath = `${flTmpImage}${ext}`;
            fs.writeFileSync(inputPath, buffer);

            await flRunFfmpeg(
                ffFotoLive(inputPath)
                    .inputOptions(['-loop', '1'])
                    .outputOptions([
                        '-t 2', '-r 15', '-an', '-c:v libx264', '-pix_fmt yuv420p',
                        '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2', '-movflags +faststart'
                    ])
                    .format('mp4')
                    .output(flTmpVideo)
            );
            flVideoBuffer = fs.readFileSync(flTmpVideo);
            flThumbBuffer = buffer;
            try { fs.unlinkSync(inputPath); } catch (error) {}
        } else {
            flVideoBuffer = buffer;

            fs.writeFileSync(flTmpVideo, flVideoBuffer);
            await flRunFfmpeg(
                ffFotoLive(flTmpVideo)
                    .outputOptions(['-frames:v 1', '-q:v 2'])
                    .output(flTmpThumb)
            );
            flThumbBuffer = fs.readFileSync(flTmpThumb);
        }

        if (!Buffer.isBuffer(flVideoBuffer) || !flVideoBuffer.length || !Buffer.isBuffer(flThumbBuffer) || !flThumbBuffer.length) {
            throw new Error('Hasil foto/video kosong setelah konversi.');
        }

        const flUpload = conn?.waUploadToServer;
        if (typeof flUpload !== 'function') {
            throw new Error('Uploader media Baileys tidak tersedia pada koneksi aktif.');
        }

        const flImageMedia = await prepareWAMessageMedia({ image: Buffer.from(flThumbBuffer) }, { upload: flUpload.bind(conn) });
        const flVideoMedia = await prepareWAMessageMedia({ video: Buffer.from(flVideoBuffer) }, { upload: flUpload.bind(conn) });

        const flPhotoMsg = generateWAMessageFromContent(m.chat, {
            imageMessage: {
                ...flImageMedia.imageMessage,
                contextInfo: { pairedMediaType: 5, statusSourceType: 0 }
            }
        }, { quoted: m });

        await conn.relayMessage(m.chat, flPhotoMsg.message, { messageId: flPhotoMsg.key.id });
        await conn.relayMessage(m.chat, {
            videoMessage: {
                ...flVideoMedia.videoMessage,
                contextInfo: { pairedMediaType: 6, statusSourceType: 0 }
            },
            messageContextInfo: {
                messageAssociation: { associationType: 12, parentMessageKey: flPhotoMsg.key }
            }
        }, {});

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        if (isImage) await m.reply('✅ FotoLive dibuat dari foto yang kamu kirim. Karena inputnya foto statis, video pasangannya menampilkan foto yang sama selama 2 detik.');
    } catch (e) {
        console.error('[FOTOLIVE ERROR]', e?.stack || e);
        try { await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }); } catch (error) {}
        await m.reply(`❌ Gagal membuat FotoLive: ${String(e?.message || 'proses media gagal').slice(0, 180)}`);
    } finally {
        for (const file of [flTmpVideo, flTmpThumb, flTmpImage, `${flTmpImage}.jpg`, `${flTmpImage}.png`, `${flTmpImage}.webp`, `${flTmpImage}.gif`]) {
            try { if (fs.existsSync(file)) fs.unlinkSync(file); } catch (error) {}
        }
    }
};

handler.help = ['fotolive'];
handler.tags = ['maker', 'tools'];
handler.command = /^(fotolive|livephoto|livepic)$/i;

export default handler;
