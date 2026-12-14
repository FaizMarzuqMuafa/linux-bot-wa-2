import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "emojigif":
{
if (!text) return replyV1(example('😍'))
try {
const axios = (axiosModule.default ?? axiosModule);
let brat = \`https://restapi-v2.simplebot.my.id/tools/emojitogif?emoji=\${encodeURIComponent(text)}\`;
let response = await axios.get(brat, { responseType: "arraybuffer" });
let videoBuffer = response.data;
let stickerBuffer = await conn.sendAsSticker(m.chat, videoBuffer, m, {
packname: global.packname,
})
} catch (err) {
console.error("Error:", err);
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:emojigif",
  commands: ["emojigif"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
