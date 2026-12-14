import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "serfikat":
{
  if (!text) return replyV1(\`Kirim perintah \${command} [teks]\\n\\nContoh: \${command} Hilman\`)

  try {
    let url = \`https://api.sxtream.xyz/maker/yapping?name=\${encodeURIComponent(text)}\`
    let res = await fetch(url)

    if (!res.ok) throw '❌ Gagal mengambil data dari API.'

    let buffer = await res.buffer()
    await conn.sendFile(m.chat, buffer, 'srtdarksistem.jpg', \`🗣️ Sertifikat Dark Sistem by \${text}\`, m)

  } catch (e) {
    console.error(e)
    await replyV1('❌ Terjadi kesalahan saat mengambil gambar.')
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:serfikat",
  commands: ["serfikat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
