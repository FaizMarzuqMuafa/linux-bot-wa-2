import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "wm":
{
if (!text) return replyV1(example("namamu dengan kirim media"))
if (!/image|video/gi.test(mime)) return replyV1(example("namamu dengan kirim media"))
if (/video/gi.test(mime) && qmsg.seconds > 15) return replyV1("Durasi vidio maksimal 15 detik!")
var image = await conn.downloadAndSaveMediaMessage(qmsg)
await conn.sendAsSticker(m.chat, image, m, {packname: text})
await fs.unlinkSync(image)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:wm",
  commands: ["wm"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
