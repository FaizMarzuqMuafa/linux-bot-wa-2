import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tttrend":
{
try {

let res = await fetch("https://tikwm.com/api/feed/list")
let json = await res.json()

if (!json.data || !json.data.length) {
return replyV1("Tidak bisa mengambil video trending")
}

let vid = json.data[0]

await conn.sendMessage(m.chat, {
video: { url: vid.play },
caption: formatTikTokInfo(tiktokInfoFromRaw(vid), "TIKTOK - TRENDING")
}, { quoted: m })

} catch (err) {
console.log(err)
await replyV1("Terjadi error saat mengambil data TikTok")
}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tttrend",
  commands: ["tttrend"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
