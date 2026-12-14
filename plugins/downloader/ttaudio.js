import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttaudio":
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
        if (!res.music) throw new Error('Provider tidak menyediakan tautan audio terpisah untuk video ini. Coba kirim link TikTok lagi beberapa saat nanti.');
        const audioFile = await downloadTikTokAsset(res.music, 'audio');
        await ttSend(() => conn.sendMessage(m.chat, { text: formatTikTokInfo(res, 'TIKTOK - AUDIO') }, { quoted: m }));
        await ttSend(() => conn.sendMessage(m.chat, {
            audio: audioFile.buffer,
            fileName: 'tiktok-audio.mp3',
            mimetype: audioFile.mime || 'audio/mpeg',
            ptt: false
        }, { quoted: m }));
        // Token tidak dihapus: user masih bisa memilih format lainnya (audio + video) selama pilihan aktif.
        selection.expiresAt = Date.now() + 5 * 60 * 1000;
        await ttSend(() => conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })).catch(() => {});
    } catch (err) {
        console.error('[TIKTOK AUDIO DOWNLOAD ERROR]', err?.stack || err);
        return replyV1(\`❌ Gagal mengunduh audio TikTok.\\n\\nDetail: \${String(err?.message || err).slice(0, 220)}\\nPilihan masih aktif agar kamu bisa mencoba lagi.\`);
    } finally {
        selection.processing = false;
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttaudio",
  commands: ["ttaudio"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
