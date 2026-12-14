import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "salam":
{

let teks = \`Wa'alaikumussalam \${pushname} 👋

Semoga harimu menyenangkan! 😊\`

conn.sendMessage(m.chat, { text: teks }, { quoted: seto })

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:salam",
  commands: ["salam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
