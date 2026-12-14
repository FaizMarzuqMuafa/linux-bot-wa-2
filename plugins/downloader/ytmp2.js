import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ytmp2":
{
 try { if (!args[0]) return replyV1(\`Gunakan: \${prefix + command} <url>\`)

await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

let url = \`https://www.sankavollerei.com/download/ytmp3?apikey=planaai&url=\${encodeURIComponent(args[0])}\`
let res = await axios.get(url)
let json = res.data

if (!json.status) return replyV1(\`❌ Gagal mengambil data dari API\`)

let { title, thumbnail, download, duration } = json.result

await conn.sendMessage(m.chat, {
  audio: { url: download },
  mimetype: 'audio/mpeg',
  fileName: \`\${title}.mp3\`,
}, { quoted: m })

} catch (err) { await replyV1(\`❌ Error\\nLogs error : \${err.message}\`) } }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ytmp2",
  commands: ["ytmp2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
