import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nglgenerator":
{

if (!text) return replyV1(\`Contoh: \${cmd} beautiful girl with handsome man\`)

    await conn.sendMessage(m.chat, {image: {url: \`https://api.taka.my.id/ngl?text=\${text}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nglgenerator",
  commands: ["nglgenerator"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
