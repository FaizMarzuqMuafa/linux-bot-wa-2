import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ngl":
{

if (!text) return replyV1(\`Contoh: \${cmd} beautiful girl with handsome man\`)

    await conn.sendMessage(m.chat, {image: {url: \`https://api.taka.my.id/ngl?text=\${text}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ngl",
  commands: ["ngl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
