import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spotifyrich":
{
    const input = String(text || '').trim()
    if (!input) return replyV1(\`Contoh: \${prefix + command} https://open.spotify.com/track/ID
atau: \${prefix + command} nama lagu\`)
    try {
        await conn.sendMessage(m.chat, { react: { text: '🟢', key: m.key } })
        await sendRichSpotify(conn, m.chat, /^https?:\\/\\//i.test(input) || /^spotify:/i.test(input) ? { url: input } : { query: input })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
    } catch (error) {
        console.error('[RICH SPOTIFY]', error?.stack || error)
        return replyV1(\`❌ Gagal membuka Rich Spotify: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:spotifyrich",
  commands: ["spotifyrich"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
