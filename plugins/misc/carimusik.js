import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "carimusik":
{
    const input = String(text || '').trim();
    if (!input) return replyV1(\`🎵 *YouTube Music Downloader*\\n\\nGunakan: \${prefix}ytmp3 <judul lagu atau link YouTube>\\nContoh: \${prefix}ytmp3 NIKI lowkey\`);
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
        let video;
        const directUrl = normalizeYouTubeUrl(input);
        if (directUrl) {
            const found = await searchYouTubeMusic(directUrl, 1);
            video = found[0];
        } else {
            const found = await searchYouTubeMusic(input, 1);
            video = found[0];
        }
        if (!video?.url) throw new Error('Lagu/video tidak ditemukan di YouTube.');

        const media = await downloadYouTubeAudio(video.url);
        const safeTitle = String(media.title || video.title || 'Xeryuu-Audio')
            .replace(/[\\\\/:*?"<>|\\r\\n]/g, '_')
            .slice(0, 160);
        await conn.sendMessage(m.chat, {
            audio: media.buffer,
            mimetype: media.mimetype || 'audio/mpeg',
            fileName: \`\${safeTitle}.\${media.ext || 'mp3'}\`,
            ptt: false
        }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (err) {
        console.error('[YTMP3 MUSIC DOWNLOAD ERROR]', err?.stack || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1(\`❌ Gagal mengunduh audio. \${err?.message || 'Penyedia audio sedang tidak tersedia.'}\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:carimusik",
  commands: ["carimusik"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
