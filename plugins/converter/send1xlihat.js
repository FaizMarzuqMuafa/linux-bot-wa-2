import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "send1xlihat":
{
if (!m.quoted) return replyV1("Reply pesan viewOnce!")
let nomor = args[0]
if (!nomor) return replyV1(\`Contoh:\\n\${prefix}send1xlihat kenomor tujuan\\ncontoh .send1xlihat 628xxxx\`)

let jid = nomor.replace(/[^0-9]/g, "") + "@s.whatsapp.net"

try {
    let msg = m.quoted?.message
    if (!msg || typeof msg !== "object") return replyV1("❌ Isi pesan yang dibalas tidak tersedia.")
    let type = Object.keys(msg).find(key => msg[key] && typeof msg[key] === "object")
    if (!type || !msg[type]) return replyV1("❌ Isi pesan tidak berisi media yang didukung.")

    if (!msg[type].viewOnce && !/viewOnceMessage/i.test(String(m.quoted?.type || ""))) return replyV1("❌ Pesan itu bukan viewOnce!")

    let media = await downloadContentFromMessage(
        msg[type],
        type == 'imageMessage' ? 'image' :
        type == 'videoMessage' ? 'video' :
        'audio'
    )

    let buffer = Buffer.from([])
    for await (const chunk of media) {
        buffer = Buffer.concat([buffer, chunk])
    }

    if (/video/.test(type)) {
        await conn.sendMessage(jid, {
            video: buffer,
            caption: msg[type].caption || ""
        })
    } else if (/image/.test(type)) {
        await conn.sendMessage(jid, {
            image: buffer,
            caption: msg[type].caption || ""
        })
    } else if (/audio/.test(type)) {
        await conn.sendMessage(jid, {
            audio: buffer,
            mimetype: "audio/mpeg",
            ptt: true
        })
    }

    await replyV1("✅ ViewOnce berhasil dikirim ke nomor!")

} catch (e) {
    console.log(e)
    await replyV1("❌ Gagal kirim viewOnce")
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:send1xlihat",
  commands: ["send1xlihat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
