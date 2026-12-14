import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilinkmenu":
{
    return replyV1(
        \`╭━━━〔 🛡️ 乂 𝐚 𝐧 𝐭 𝐢 𝐥 𝐢 𝐧 𝐤 & 𝐬 𝐞 𝐜 𝐮 𝐫 𝐢 𝐭 𝐲 - 𝐦 𝐞 𝐧 𝐮 乂 〕━━━╮\\n\` +
        \`│ .antilinkall <on/off>\\n\` +
        \`│ .antilinkch <on/off>\\n\` +
        \`│ .antilinkig <on/off>\\n\` +
        \`│ .antilinktele <on/off>\\n\` +
        \`│ .antiwame <on/off>\\n\` +
        \`│ .antitagsw <on/off>\\n\` +
        \`│ .antispam <on/off>\\n\` +
        \`│ .antikudeta <on/off>\\n\` +
        \`│ .antipromosi <on/off>\\n\` +
        \`│ .antivirtex <on/off>\\n\` +
        \`│ .antibot <on/off>\\n\` +
        \`╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
        \`Pengaturan anti-fitur tertentu membutuhkan hak admin grup. Ketik .menukategori untuk kembali ke kategori.\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilinkmenu",
  commands: ["antilinkmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
