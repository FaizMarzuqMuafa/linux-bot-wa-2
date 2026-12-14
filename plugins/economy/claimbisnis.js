import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "claimbisnis":
{
    const result =
        economy.claimBusiness(
            m.sender
        )

    if (!result.ok) {
        if (result.error === 'NO_BUSINESS') {
            return replyV1(
                \`❌ Kamu belum mempunyai bisnis.\\n\` +
                \`Gunakan \${prefix}bisnis\`
            )
        }

        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Business income belum tersedia.\\n\` +
                \`Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }
    }

    return replyV1(
        \`🏢 *BUSINESS INCOME*\\n\\n\` +
        \`💰 Kamu mendapatkan Rp\${economy.formatMoney(result.reward)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:claimbisnis",
  commands: ["claimbisnis"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
