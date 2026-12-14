import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "animemenu":
{
    return replyV1(
        \`╭━━━〔 🎌 乂 𝐚 𝐧 𝐢 𝐦 𝐞 - 𝐦 𝐞 𝐧 𝐮 乂 〕━━━╮\\n\` +
        \`│ .animegirl\\n\` +
        \`│ .animefind <reply foto>\\n\` +
        \`│ .toanime <reply foto>\\n\` +
        \`│ .waifu\\n\` +
        \`╰━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
        \`Untuk kembali ke daftar kategori, ketik .menukategori.\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:animemenu",
  commands: ["animemenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
