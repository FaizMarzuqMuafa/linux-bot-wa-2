import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "carbonify":
{

if (!text) return replyV1(\`Contoh: \${cmd} Lyrra\`)

  await conn.sendMessage(m.chat, {image: {url: \`https://api.zenzxz.my.id/api/maker/carbonify?input=\${text}&title=\${pushname}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:carbonify",
  commands: ["carbonify"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
