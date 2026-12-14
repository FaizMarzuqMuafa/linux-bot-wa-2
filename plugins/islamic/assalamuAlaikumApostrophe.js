import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "assalamu'alaikum":
{

let teks = \`Wa'alaikumussalam \${pushname} 👋

Semoga harimu menyenangkan! 😊\`

conn.sendMessage(m.chat, { text: teks }, { quoted: seto })

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:assalamu'alaikum",
  commands: ["assalamu'alaikum"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
