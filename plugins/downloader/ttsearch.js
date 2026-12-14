import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttsearch":
{
    const query = String(text || '').trim()
    if (query.length < 2) return replyV1(\`Masukkan kata kunci TikTok.\\nContoh: \${prefix}ttsearch kucing lucu\`)
    try {
        const response = await axios.get('https://api.agatz.xyz/api/tiktoksearch', {
            params: { message: query }, timeout: 15000, maxContentLength: 3 * 1024 * 1024
        })
        const body = response.data || {}
        const candidates = Array.isArray(body.data) ? body.data : Array.isArray(body.result) ? body.result : []
        const video = candidates.find(item => item && typeof (item.play || item.playUrl || item.url) === 'string')
        if (!video) return replyV1('❌ Hasil pencarian tidak tersedia atau provider mengubah format respons. Coba kata kunci lain.')
        const videoUrl = video.play || video.playUrl || video.url
        const authorName = video.author?.nickname || video.author?.unique_id || video.author || 'Tidak tersedia'
        await conn.sendMessage(m.chat, {
            video: { url: videoUrl },
            mimetype: 'video/mp4',
            caption: formatTikTokInfo(tiktokInfoFromRaw(video), 'TIKTOK - SEARCH') + '\\n\\nKata kunci: ' + query.slice(0, 120)
        }, { quoted: m })
    } catch (error) {
        console.error('[TIKTOK SEARCH]', error?.response?.status || error?.message || error)
        return replyV1(\`❌ TikTok Search gagal: \${String(error?.response?.status || error?.message || 'Provider tidak tersedia').slice(0, 180)}\`)
    }
    return
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttsearch",
  commands: ["ttsearch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
