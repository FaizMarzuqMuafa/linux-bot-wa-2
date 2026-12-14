import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pakustad":
{

if (!text) return replyV1(\`Contoh: \${cmd} kenapa xnalz ganteng\`)

    await conn.sendMessage(m.chat, {image: {url: \`https://api.taka.my.id/tanya-ustad?quest=\${text}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pakustad",
  commands: ["pakustad"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
