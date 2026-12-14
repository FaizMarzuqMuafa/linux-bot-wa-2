import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tomedia":
{
    if (!m.quoted) return replyV1(\`⚠️ Reply ke *dokumen foto/video* yang ingin dikonversi menjadi media!\`)

    let mime = m.quoted.mimetype || ''
    if (!/image|video/.test(mime)) return replyV1(\`⚠️ File tidak didukung! Harus berupa dokumen *foto* atau *video*.\`)

    try {
        let media = await m.quoted.download()
        if (!media) return replyV1(\`❌ Gagal mengunduh media.\`)
        await replyV1(" loading...")
        if (/image/.test(mime)) {
            await conn.sendMessage(m.chat, { image: media, caption: \`✅ Berhasil dikonversi dari dokumen ke foto.\` }, { quoted: m })
        } else if (/video/.test(mime)) {
            await conn.sendMessage(m.chat, { video: media, caption: \`✅ Berhasil dikonversi dari dokumen ke video.\` }, { quoted: m })
        } else {
            await replyV1(\`❌ Format file tidak dikenali.\`)
        }
    } catch (err) {
        console.error(err)
        await replyV1(\`❌ Terjadi kesalahan saat konversi media.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tomedia",
  commands: ["tomedia"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
