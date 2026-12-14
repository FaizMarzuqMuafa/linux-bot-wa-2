import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "carboncodeimage":
{

if (!text) return replyV1(\`Contoh: \${cmd} Lyrra\`)

  await conn.sendMessage(m.chat, {image: {url: \`https://api.zenzxz.my.id/api/maker/carbonify?input=\${text}&title=\${pushname}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:carboncodeimage",
  commands: ["carboncodeimage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
