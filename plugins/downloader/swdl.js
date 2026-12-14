import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "swdl":
{
    if (!m.quoted) return replyV1('❌ Reply status WhatsApp yang mau di-download')

    let q = m.quoted
    let mime = (q.msg || q).mimetype || (q.msg || q).mime || ''

    if (!/image|video/.test(mime)) {
        return replyV1('❌ Status harus berupa foto atau video')
    }

    let media = await q.download()

    if (/image/.test(mime)) {
        await conn.sendMessage(m.chat, {
            image: media,
            caption: '📥 Status WhatsApp berhasil di-download'
        }, { quoted: m })
    } else if (/video/.test(mime)) {
        await conn.sendMessage(m.chat, {
            video: media,
            caption: '📥 Status WhatsApp berhasil di-download'
        }, { quoted: m })
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:swdl",
  commands: ["swdl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
