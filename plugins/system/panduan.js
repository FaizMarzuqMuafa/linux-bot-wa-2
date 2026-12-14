import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "panduan":
{
const fs = (fsModule.default ?? fsModule)

await conn.sendMessage(m.chat, {
    audio: readProjectAsset('media/panduan.mp3'),
    mimetype: 'audio/mp4',
    ptt: true
  }, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:panduan",
  commands: ["panduan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
