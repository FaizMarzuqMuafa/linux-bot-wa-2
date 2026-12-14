import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tohd":
{
try {

if (!m.quoted) return replyV1("📸 reply gambar")

let mime = (m.quoted.msg || m.quoted).mimetype || ''
if (!mime.includes("image")) return replyV1("❌ harus gambar")

await replyV1("⏳ processing HD...")

let buffer = await m.quoted.download()
if (!buffer) return replyV1("❌ gagal ambil gambar")

const HD = async (buffer) => {
try {
const img = await jimp.read(buffer)

return await img
.resize(img.bitmap.width * 4, img.bitmap.height * 4)
.quality(100)
.getBufferAsync(jimp.MIME_JPEG)

} catch (e) {
console.log("JIMP ERROR:", e)
throw "jimp error"
}
}

let hasil = await HD(buffer)

await conn.sendMessage(m.chat, {
image: hasil,
caption: "✨ HD 4x berhasil\\n> XNALZNOTDEV"
}, { quoted: m })

} catch (e) {
console.log("ERROR HD:", e)
await replyV1("❌ gagal convert HD (image tidak support)")
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tohd",
  commands: ["tohd"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
