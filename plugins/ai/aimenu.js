import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "aimenu":
{
    return replyV1(
        \`╭━━━〔 🤖 乂 𝐚 𝐢 & 𝐜 𝐡 𝐚 𝐭 - 𝐦 𝐞 𝐧 𝐮 乂 〕━━━╮\\n\` +
        \`│ .autorespesan <on/off>\\n\` +
        \`│ .xnalzAirespon <on/off>\\n\` +
        \`│ .waguri <on/off/status>\\n\` +
        \`│ .checkerror <ZIP/foto log/teks log>\\n\` +
        \`│ .fixerror <log error>\\n\` +
        \`│ .ttsanime <teks>\\n\` +
        \`│ .tts <teks>\\n\` +
        \`│ .chatgpt <pertanyaan>\\n\` +
        \`│ .xnalz <pertanyaan>\\n\` +
        \`│ .google <pencarian>\\n\` +
        \`╰━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
        \`Pilih perintah sesuai kebutuhan. Untuk melihat kategori lain, ketik .menukategori.\`
    )
}
break
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:aimenu",
  commands: ["aimenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
