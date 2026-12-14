import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekdevice":
{
let target = m.mentionedJid[0] || m.sender

let device = m.key.id.length > 21 ? "Android 🤖" : "WhatsApp Web / iPhone 🍎"

await replyV1(\`📱 Device Info
User: @\${target.split("@")[0]}
Device: \${device}\`, { mentions: [target] })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekdevice",
  commands: ["cekdevice"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
