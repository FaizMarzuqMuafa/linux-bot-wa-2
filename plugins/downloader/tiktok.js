import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktok":
{
    const ttSend = (fn) => {
        const gate = (global.__xeryuuTtGate ||= { last: 0, chain: Promise.resolve() });
        const run = async () => {
            const wait = Math.max(0, gate.last + 1500 - Date.now());
            if (wait) await new Promise(resolve => setTimeout(resolve, wait));
            let delay = 3000;
            for (let attempt = 0; ; attempt++) {
                try {
                    const result = await fn();
                    gate.last = Date.now();
                    return result;
                } catch (error) {
                    gate.last = Date.now();
                    const message = String(error?.message || error);
                    const limited = /rate-overlimit|rate[ -]?limit|too many requests|\\b429\\b/i.test(message) || error?.data === 429;
                    if (!limited || attempt >= 3) throw error;
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2;
                }
            }
        };
        const next = gate.chain.then(run, run);
        gate.chain = next.catch(() => {});
        return next;
    };
    const inputUrl = String(args[0] || '').trim();
    if (!inputUrl) {
        return replyV1(
            '🎵 *' + tiktokSpacedBold('TIKTOK - DOWNLOADER') + '*\\n\\n' +
            'Kirim link TikTok untuk memilih format unduhan.\\n\\n' +
            'Contoh:\\n.tiktok https://vt.tiktok.com/xxxx'
        );
    }

    let parsedTikTokUrl;
    try {
        parsedTikTokUrl = new URL(inputUrl);
    } catch {
        return replyV1('❌ Link TikTok tidak valid. Kirim URL lengkap yang diawali https://.');
    }
    const tikTokHost = String(parsedTikTokUrl.hostname || '').toLowerCase().replace(/^www\\./, '');
    if (!['http:', 'https:'].includes(parsedTikTokUrl.protocol) ||
        !(tikTokHost === 'tiktok.com' || tikTokHost.endsWith('.tiktok.com'))) {
        return replyV1('❌ Link harus berasal dari TikTok, misalnya https://www.tiktok.com/... atau https://vt.tiktok.com/...');
    }

    const ttCooldown = (global.__xeryuuTtCooldown ||= new Map());
    if (Date.now() - (ttCooldown.get(m.sender) || 0) < 6000) return replyV1('⏳ Tunggu beberapa detik sebelum mengirim link TikTok berikutnya.');
    ttCooldown.set(m.sender, Date.now());

    await ttSend(() => conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })).catch(() => {});

    try {
        let res = await tiktok2x(inputUrl);
        if (res?.error) {
            const scraprResult = await extractScrapr(inputUrl, 'tiktok');
            const downloads = Array.isArray(scraprResult?.downloads) ? scraprResult.downloads : [];
            const explicitVideoDownloads = downloads.filter(item => {
                const hint = \`\${item?.type || ''} \${item?.quality || ''} \${item?.filename || ''} \${item?.url || ''}\`.toLowerCase();
                return /video|\\.mp4(?:$|[?#])|\\.mov(?:$|[?#])|\\.webm(?:$|[?#])/.test(hint);
            });
            const videoDownloads = (explicitVideoDownloads.length ? explicitVideoDownloads : downloads.filter(item => {
                const hint = \`\${item?.type || ''} \${item?.filename || ''} \${item?.url || ''}\`.toLowerCase();
                return !/audio|image|photo|\\.(?:mp3|m4a|aac|png|jpe?g|webp)(?:$|[?#])/.test(hint);
            })).sort((a, b) => {
                const qa = Number(String(a?.quality || '').match(/\\d+/)?.[0] || 0);
                const qb = Number(String(b?.quality || '').match(/\\d+/)?.[0] || 0);
                return qb - qa;
            });
            const audioDownload = downloads.find(item => {
                const hint = \`\${item?.type || ''} \${item?.filename || ''} \${item?.url || ''}\`.toLowerCase();
                return /audio|\\.mp3(?:$|[?#])|\\.m4a(?:$|[?#])|\\.aac(?:$|[?#])/.test(hint);
            });
            const imageDownloads = downloads.filter(item => {
                const imageUrl = String(item?.url || '');
                const hint = [item?.type, item?.filename, imageUrl].map(value => String(value || '')).join(' ').toLowerCase();
                return /image|photo|slide|picture|\\.(?:png|jpe?g|webp)(?:$|[?#])/.test(hint) && imageUrl.startsWith('https://');
            });
            if (!videoDownloads.length && imageDownloads.length) {
                res = {
                    title: scraprResult?.title || 'TikTok Photo',
                    cover: scraprResult?.thumbnail || imageDownloads[0]?.url || '',
                    origin_cover: scraprResult?.thumbnail || imageDownloads[0]?.url || '',
                    no_watermark_hd: '', no_watermark: '', watermark: '',
                    music: audioDownload?.url || '', duration: 0,
                    images: imageDownloads.map(item => item.url)
                };
            } else {
                if (!videoDownloads.length) throw new Error(res.message || 'TikTok tidak mengembalikan tautan media yang bisa diunduh.');
                const markedHd = videoDownloads.find(item => /hd|1080|1440|2160|2k|4k|720p/i.test([item?.quality, item?.filename, item?.url].map(value => String(value || '')).join(' ')));
                res = {
                    title: scraprResult?.title || 'TikTok Video',
                    cover: scraprResult?.thumbnail || '',
                    origin_cover: scraprResult?.thumbnail || '',
                    no_watermark_hd: markedHd?.url || '',
                    no_watermark: videoDownloads[0]?.url || '',
                    watermark: '',
                    music: audioDownload?.url || '',
                    duration: 0,
                    images: []
                };
            }
        }

        if (Array.isArray(res.images) && res.images.length) {
            return replyV1('📸 Postingan ini berisi foto TikTok. Gunakan command khusus: ' + prefix + 'ttfoto ' + inputUrl);
        }
        if (!res.no_watermark_hd && !res.no_watermark && !res.watermark) {
            throw new Error('Tautan video tidak ditemukan. Pastikan postingan TikTok bersifat publik.');
        }

        const token = createTikTokDownloadSelection({
            sender: m.sender,
            chat: m.chat,
            url: inputUrl,
            result: res
        });
        const title = String(res.title || 'TikTok Video').replace(/[\\r\\n\\u0000-\\u001f]/g, ' ').trim().slice(0, 140) || 'TikTok Video';
        const hdStatus = res.no_watermark_hd
            ? '🎬 Video: sumber HD diprioritaskan'
            : '🎬 Video: kualitas terbaik yang disediakan sumber';
        const menuText =
            formatTikTokInfo(res, 'TIKTOK - DOWNLOADER') + '\\n\\n' +
            'Pilih format unduhan:\\n' +
            hdStatus + '\\n' +
            '🎧 Audio — suara/musik saja\\n' +
            '🎥 Video — MP4, HD jika tersedia\\n\\n' +
            '💡 Bisa pilih audio dan video sekaligus. Pilihan aktif 5 menit.';
        let thumbnailBuffer = null;
        const thumbnailUrl = String(res.origin_cover || res.cover || '').trim();
        if (thumbnailUrl.startsWith('https://')) {
            try {
                const thumbnailResponse = await axios.get(thumbnailUrl, {
                    responseType: 'arraybuffer', timeout: 15000, maxContentLength: 5 * 1024 * 1024,
                    headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' }
                });
                const candidateBuffer = Buffer.from(thumbnailResponse.data || '');
                const contentType = String(thumbnailResponse.headers?.['content-type'] || '').toLowerCase();
                const signature = candidateBuffer.subarray(0, 12);
                const looksLikeImage = contentType.startsWith('image/') ||
                    (signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff) ||
                    candidateBuffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' ||
                    (signature.toString('ascii', 0, 4) === 'RIFF' && signature.toString('ascii', 8, 12) === 'WEBP') ||
                    signature.toString('ascii', 0, 4) === 'GIF8';
                if (looksLikeImage && candidateBuffer.length) thumbnailBuffer = candidateBuffer;
            } catch (thumbnailError) {
                console.warn('[TIKTOK THUMBNAIL]', thumbnailError?.message || thumbnailError);
            }
        }
        const fallbackText = \`\${menuText}\\n\\nTombol tidak muncul? Ketik manual:\\n\${prefix}ttaudio \${token}\\n\${prefix}ttvideo \${token}\`;
        await ttSend(() => sendWaListMenu({
            text: menuText,
            title: '📥 Pilih Format',
            footer: 'Xeryuu-MD V18 × Sendrich • TikTok',
            sections: [{
                title: 'Format Unduhan',
                rows: [
                    { title: '🎧 Download Audio', description: 'Suara/musik saja (MP3)', id: \`\${prefix}ttaudio \${token}\` },
                    { title: '🎬 Download Video HD', description: 'MP4 tanpa watermark, HD jika tersedia', id: \`\${prefix}ttvideo \${token}\` }
                ]
            }],
            imageBuffer: thumbnailBuffer,
            fallbackText
        }));
        await ttSend(() => conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })).catch(() => {});
    } catch (err) {
        console.error('[TIKTOK MENU ERROR]', err?.stack || err);
        await ttSend(() => conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } })).catch(() => {});
        return replyV1(\`❌ Gagal menyiapkan unduhan TikTok.\\n\\nDetail: \${String(err?.message || err).slice(0, 240)}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktok",
  commands: ["tiktok"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
