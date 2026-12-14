import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kerja":
{
    const result =
        economy.work(m.sender)

    if (!result.ok) {
        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Kamu masih lelah.\\n\` +
                \`Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }

        if (result.error === 'ENERGY') {
            return replyV1(
                '⚡ Energy tidak cukup. Gunakan .rest atau makanan.'
            )
        }
    }

    return replyV1(
        \`💼 *WORK*\\n\\n\` +
        \`👷 Pekerjaan: \${result.job}\\n\` +
        \`💰 Penghasilan: Rp\${economy.formatMoney(result.reward)}\\n\` +
        \`⭐ XP bertambah\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kerja",
  commands: ["kerja"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
