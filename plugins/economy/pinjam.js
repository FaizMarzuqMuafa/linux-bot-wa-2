import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinjam":
{
    const balance =
        economy.getBalance(
            m.sender
        )

    const amount =
        Number(
            economy.parseAmount(
                args[0],
                Number.MAX_SAFE_INTEGER
            )
        )

    if (
        !amount ||
        amount <= 0
    ) {
        return replyV1(
            \`Contoh: \${prefix}pinjam 50k\`
        )
    }

    const result =
        economy.loan(
            m.sender,
            amount
        )

    if (!result.ok) {
        if (result.error === 'HAS_LOAN') {
            return replyV1(
                \`❌ Kamu masih memiliki hutang Rp\${economy.formatMoney(result.amount)}\`
            )
        }

        if (result.error === 'LIMIT') {
            return replyV1(
                \`❌ Melebihi limit pinjaman.\\n\` +
                \`Limit: Rp\${economy.formatMoney(result.maxLoan)}\`
            )
        }
    }

    return replyV1(
        \`💳 *PINJAMAN*\\n\\n\` +
        \`💵 Diterima: Rp\${economy.formatMoney(result.received)}\\n\` +
        \`📈 Bunga: Rp\${economy.formatMoney(result.fee)}\\n\` +
        \`💸 Total hutang: Rp\${economy.formatMoney(result.total)}\\n\\n\` +
        \`Bayar dengan:\\n\` +
        \`\${prefix}bayarhutang <jumlah>\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pinjam",
  commands: ["pinjam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
