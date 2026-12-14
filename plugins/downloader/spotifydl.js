import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spotifydl":
{
    const input = String(text || '').trim();
    if (!input) return replyV1(\`🎵 *Spotify Downloader*\\n\\nContoh: \${prefix}spdl https://open.spotify.com/track/ID\`);
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
        const media = await downloadSpotifyAudio(input);
        const safeTitle = String(media.title || 'Spotify-Audio').replace(/[\\\\/:*?"<>|\\r\\n]/g, '_').slice(0, 160);
        const caption = \`🎵 *\${media.title || 'Spotify Audio'}*\\n👤 \${media.artist || 'Unknown Artist'}\\n📡 Provider: \${media.provider || 'Spotify Downloader'}\`;
        await conn.sendMessage(m.chat, {
            audio: media.buffer,
            mimetype: media.mimetype || 'audio/mpeg',
            fileName: \`\${safeTitle}.\${media.ext || 'mp3'}\`,
            ptt: false
        }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[SPOTIFY DOWNLOAD ERROR]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1(\`❌ Gagal mengunduh track Spotify. \${error?.message || 'Penyedia sedang tidak tersedia.'}\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:spotifydl",
  commands: ["spotifydl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
