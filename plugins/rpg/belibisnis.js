import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "belibisnis":
{
    const type =
        args[0]

    const result =
        economy.buyBusiness(
            m.sender,
            type
        )

    if (!result.ok) {
        if (result.error === 'BUSINESS') {
            return replyV1(
                \`❌ Bisnis tidak ditemukan.\\n\` +
                \`Gunakan \${prefix}bisnis\`
            )
        }

        if (result.error === 'OWNED') {
            return replyV1(
                '❌ Kamu sudah mempunyai bisnis.'
            )
        }

        if (result.error === 'BALANCE') {
            return replyV1(
                \`❌ Saldo tidak cukup.\\n\` +
                \`Butuh: Rp\${economy.formatMoney(result.business?.price || 0)}\`
            )
        }
    }

    return replyV1(
        \`✅ Berhasil membeli bisnis *\${result.business.name}*!\\n\\n\` +
        \`💰 Income bisa diambil setiap 24 jam dengan:\\n\` +
        \`\${prefix}claimbisnis\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:belibisnis",
  commands: ["belibisnis"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
