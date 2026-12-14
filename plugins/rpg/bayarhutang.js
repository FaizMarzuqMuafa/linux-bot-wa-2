import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bayarhutang":
{
    const user =
        economy.getUser(
            m.sender
        )

    if (
        user.loan.amount <= 0
    ) {
        return replyV1(
            '✅ Kamu tidak mempunyai hutang.'
        )
    }

    const amount =
        economy.parseAmount(
            args[0],
            economy.getBalance(
                m.sender
            )
        )

    if (!amount) {
        return replyV1(
            \`Hutang kamu: Rp\${economy.formatMoney(user.loan.amount)}\`
        )
    }

    const result =
        economy.repayLoan(
            m.sender,
            amount
        )

    if (!result.ok) {
        return replyV1(
            \`❌ Saldo tidak cukup.\\n\` +
            \`Saldo: Rp\${economy.formatMoney(result.balance)}\`
        )
    }

    return replyV1(
        \`✅ Pembayaran hutang berhasil.\\n\\n\` +
        \`💸 Dibayar: Rp\${economy.formatMoney(result.paid)}\\n\` +
        \`📉 Sisa hutang: Rp\${economy.formatMoney(result.remaining)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bayarhutang",
  commands: ["bayarhutang"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
