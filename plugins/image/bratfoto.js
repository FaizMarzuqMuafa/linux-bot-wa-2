import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bratfoto":
{

if (!text) return replyV1(\`Contoh: \${cmd} beautiful girl with handsome man\`)

    await conn.sendMessage(m.chat, {image: {url: \`https://aqul-brat.hf.space/?text=\${text}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bratfoto",
  commands: ["bratfoto"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
