import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "beli":
{
    const item =
        args[0]

    const amount =
        Math.max(
            1,
            parseInt(args[1] || '1')
        )

    const result =
        economy.buy(
            m.sender,
            item,
            amount
        )

    if (!result.ok) {
        if (result.error === 'ITEM') {
            return replyV1(
                \`❌ Item tidak ditemukan.\\nGunakan \${prefix}shop\`
            )
        }

        if (result.error === 'BALANCE') {
            return replyV1(
                \`❌ Saldo tidak cukup.\\n\` +
                \`Saldo: Rp\${economy.formatMoney(result.balance)}\`
            )
        }

        return replyV1(
            '❌ Jumlah pembelian tidak valid.'
        )
    }

    return replyV1(
        \`✅ Pembelian berhasil.\\n\\n\` +
        \`📦 Item: \${item}\\n\` +
        \`🔢 Jumlah: \${amount}\\n\` +
        \`💰 Total: Rp\${economy.formatMoney(result.total)}\\n\` +
        \`💵 Sisa: Rp\${economy.formatMoney(result.balance)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:beli",
  commands: ["beli"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
