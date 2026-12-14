import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttvideo":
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
    const resolved = getTikTokDownloadSelection(args[0], m.sender, m.chat);
    if (resolved.error) return replyV1(\`⚠️ \${resolved.error}\`);
    const { selection, token } = resolved;
    if (selection.processing) return replyV1('⏳ Pilihan ini sedang diproses. Tunggu sampai unduhan selesai.');

    selection.processing = true;
    await ttSend(() => conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })).catch(() => {});
    try {
        const res = selection.result || {};
        const candidates = [
            { url: res.no_watermark_hd, quality: 'HD' },
            { url: res.no_watermark, quality: 'Best available' },
            { url: res.watermark, quality: 'Best available' }
        ].filter(item => item.url);
        const uniqueCandidates = [];
        const seenUrls = new Set();
        for (const item of candidates) {
            if (seenUrls.has(item.url)) continue;
            seenUrls.add(item.url);
            uniqueCandidates.push(item);
        }

        let videoFile = null;
        let selectedQuality = 'Best available';
        let lastVideoError = null;
        for (const candidate of uniqueCandidates) {
            try {
                videoFile = await downloadTikTokAsset(candidate.url, 'video');
                selectedQuality = candidate.quality;
                break;
            } catch (error) {
                lastVideoError = error;
                console.warn('[TIKTOK VIDEO SOURCE FALLBACK]', error?.message || error);
            }
        }
        if (!videoFile) throw new Error(lastVideoError?.message || 'File video TikTok tidak dapat diambil.');

        const title = String(res.title || 'TikTok Video').replace(/[\\r\\n\\u0000-\\u001f]/g, ' ').trim().slice(0, 140) || 'TikTok Video';
        const qualityCaption = selectedQuality === 'HD'
            ? '✅ Sumber HD dipilih'
            : res.no_watermark_hd
                ? '⚠️ Tautan HD gagal diambil; kualitas terbaik yang tersedia digunakan'
                : 'ℹ️ HD tidak disediakan oleh sumber; kualitas terbaik yang tersedia digunakan';
        const caption =
            formatTikTokInfo(res, 'TIKTOK - VIDEO') + '\\n\\n' +
            \`\${qualityCaption}\\n\\n\` +
            '> ᴄʀᴇᴀᴛᴇᴅ 𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯';
        await ttSend(() => conn.sendMessage(m.chat, {
            video: videoFile.buffer,
            fileName: 'tiktok-hd.mp4',
            mimetype: videoFile.mime || 'video/mp4',
            caption
        }, { quoted: m }));

        // Token tidak dihapus: user masih bisa memilih format lainnya (audio + video) selama pilihan aktif.
        selection.expiresAt = Date.now() + 5 * 60 * 1000;
        await ttSend(() => conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })).catch(() => {});
    } catch (err) {
        console.error('[TIKTOK VIDEO DOWNLOAD ERROR]', err?.stack || err);
        return replyV1(\`❌ Gagal mengunduh video TikTok.\\n\\nDetail: \${String(err?.message || err).slice(0, 220)}\\nPilihan masih aktif agar kamu bisa mencoba lagi.\`);
    } finally {
        selection.processing = false;
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttvideo",
  commands: ["ttvideo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
