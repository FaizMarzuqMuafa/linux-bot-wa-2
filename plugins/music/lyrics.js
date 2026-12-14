import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lyrics":
{
    const query = String(text || '').trim();
    if (!query) return replyV1(\`🎼 *Lyrics / Lirik Lagu*\\n\\nContoh: \${prefix}lyrics NIKI lowkey\`);
    try {
        await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {});
        const lyrics = await getLyrics(query);
        if (!lyrics) return replyV1('❌ Lirik tidak ditemukan. Coba gunakan judul lagu dan nama artis yang lebih lengkap.');
        let content = String(lyrics.plainLyrics || '').trim();
        if (!content && lyrics.syncedLyrics) {
            content = String(lyrics.syncedLyrics)
                .split(/\\r?\\n/)
                .map(line => line.replace(/^\\s*\\[[^\\]]+\\]\\s*/, '').trim())
                .filter(Boolean)
                .join('\\n');
        }
        if (!content) return replyV1('❌ Lirik tersedia tetapi teksnya kosong.');
        const maxChunk = 3200;
        const chunks = [];
        for (let i = 0; i < content.length; i += maxChunk) chunks.push(content.slice(i, i + maxChunk));
        for (let i = 0; i < chunks.length; i++) {
            const head = i === 0
                ? \`🎼 *\${lyrics.title || query}*\\n👤 \${lyrics.artist || 'Artis tidak diketahui'}\\n\\n\`
                : \`🎼 *LIRIK — LANJUTAN \${i + 1}*\\n\\n\`;
            await conn.sendMessage(m.chat, { text: head + chunks[i] }, { quoted: m });
        }
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[LYRICS COMMAND ERROR]', error?.stack || error);
        return replyV1('❌ Gagal mengambil lirik saat ini. Coba lagi beberapa saat nanti.');
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:lyrics",
  commands: ["lyrics"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
