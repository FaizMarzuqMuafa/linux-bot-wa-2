import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakecallwa":
{

if (!text) return replyV1(\`Contoh: \${cmd} Marin | 19.00\`)
  let [l, r] = text.split\`|\`
if (!l) l = ''
if (!r) r = ''
const avatar = await conn.profilePictureUrl(m.sender, "image").catch(() => 'https://files.catbox.moe/bllx44.jpg')
  await conn.sendMessage(m.chat, {image: {url: \`https://api.zenzxz.my.id/api/maker/fakecall?nama=\${l}&durasi=\${r}&avatar=\${avatar}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fakecallwa",
  commands: ["fakecallwa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
