import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
switch (String(command || '').toLowerCase()) {
case "tiktoksticker": {
    const inputUrl = String(args[0] || '').trim();
    if (!inputUrl) {
        return replyV1('🎞️ *TIKTOK TO STICKER*\\n\\nKirim tautan video TikTok untuk dijadikan stiker WhatsApp.\\nContoh: ' + prefix + 'tiktoksticker https://www.tiktok.com/@user/video/123456789');
    }
    let parsedUrl;
    try { parsedUrl = new URL(inputUrl); }
    catch { return replyV1('❌ Tautan tidak valid. Kirim URL TikTok lengkap yang diawali https://.'); }
    const hostname = String(parsedUrl.hostname || '').toLowerCase().replace(/^www\\./, '');
    if (!['http:', 'https:'].includes(parsedUrl.protocol) || !(hostname === 'tiktok.com' || hostname.endsWith('.tiktok.com'))) {
        return replyV1('❌ Tautan harus berasal dari TikTok.');
    }
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
    try {
        const result = await tiktok2(inputUrl);
        if (!result || result.error) throw new Error(result?.message || 'Gagal mengambil video TikTok.');
        if (Array.isArray(result.images) && result.images.length && !result.no_watermark && !result.no_watermark_hd) {
            throw new Error('Tautan ini berisi TikTok Photo/Slide, bukan video. Gunakan .tiktokslide untuk mengunduh fotonya.');
        }
        const videoUrl = String(result.no_watermark_hd || result.no_watermark || result.watermark || '').trim();
        if (!videoUrl || !/^https?:\\/\\//i.test(videoUrl)) throw new Error('URL video tidak ditemukan. Pastikan postingan TikTok bersifat publik.');
        const response = await axios.get(videoUrl, {
            responseType: 'arraybuffer',
            timeout: 45000,
            maxContentLength: 25 * 1024 * 1024,
            maxBodyLength: 25 * 1024 * 1024,
            headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36' }
        });
        const videoBuffer = Buffer.from(response.data || []);
        if (videoBuffer.length < 32) throw new Error('Data video kosong atau terlalu kecil.');
        if (videoBuffer.length > 25 * 1024 * 1024) throw new Error('Ukuran video lebih dari batas 25 MB.');
        const mime = String(response.headers?.['content-type'] || '').toLowerCase();
        const signature = videoBuffer.subarray(0, 64).toString('latin1');
        if (!mime.includes('video') && !signature.includes('ftyp')) {
            throw new Error('Respons unduhan bukan file video MP4. Coba tautan TikTok publik lainnya.');
        }
        if (typeof conn.sendAsSticker !== 'function') throw new Error('Helper konversi stiker Xeryuu tidak tersedia.');
        await conn.sendAsSticker(m.chat, videoBuffer, m, {
            packname: global.packname || 'Xeryuu-MD',
            author: global.author || 'XnalzNotDev'
        });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[TIKTOK STICKER ERROR]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1('❌ Gagal mengubah video TikTok menjadi stiker.\\n\\n' + String(error?.message || error).slice(0, 220));
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktoksticker",
  commands: ["tiktoksticker"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
