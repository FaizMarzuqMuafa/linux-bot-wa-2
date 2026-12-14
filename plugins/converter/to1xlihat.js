import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "to1xlihat":
{
    if (!m.quoted) return replyV1('Reply foto / video nya!')

    let msg = m.quoted
    let mime = (msg.msg || msg).mimetype || ''

    if (/image/.test(mime)) {
        let media = await msg.download()

        await conn.sendMessage(m.chat, {
            viewOnce: true,
            image: media,
            caption: '👁️ 1x Lihat'
        }, { quoted: m })

    } else if (/video/.test(mime)) {
        let media = await msg.download()

        await conn.sendMessage(m.chat, {
            viewOnce: true,
            video: media,
            caption: '👁️ 1x Lihat'
        }, { quoted: m })

    } else {
        return replyV1('Hxeryuu-ai bisa untuk foto / video!')
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:to1xlihat",
  commands: ["to1xlihat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
