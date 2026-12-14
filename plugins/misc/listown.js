import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listown":
{
if (owners.length < 1) return replyV1("Tidak ada owner tambahan")
let teks = \`\\n *乂 List all owner tambahan*\\n\`
for (let i of owners) {
teks += \`\\n* \${i.split("@")[0]}
* *Tag :* @\${i.split("@")[0]}\\n\`
}
conn.sendMessage(m.chat, {text: teks, mentions: owners}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:listown",
  commands: ["listown"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
