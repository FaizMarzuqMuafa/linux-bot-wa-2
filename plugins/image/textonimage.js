import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "textonimage":
{

if (!text) return replyV1(\`Contoh: \${cmd} Lyrra\`)

  await conn.sendMessage(m.chat, {image: {url: \`https://api.zenzxz.my.id/api/maker/animegirl/image?text=\${text}\` }, caption: "" }, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:textonimage",
  commands: ["textonimage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
