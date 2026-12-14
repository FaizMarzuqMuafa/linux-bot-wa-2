import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "transfer":
{
    const target =
        m.mentionedJid?.[0]

    if (!target) {
        return replyV1(
            \`❌ Tag user tujuan.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}transfer @user 10k\`
        )
    }

    if (target === m.sender) {
        return replyV1(
            '❌ Tidak bisa transfer ke diri sendiri.'
        )
    }

    const amountArg =
        args.find(x =>
            /^(all|semua|\\d+(?:\\.\\d+)?[kmb]?)$/i
                .test(String(x))
        )

    const balance =
        economy.getBalance(m.sender)

    const amount =
        economy.parseAmount(
            amountArg,
            balance
        )

    if (!amount) {
        return replyV1(
            \`❌ Jumlah transfer tidak valid.\\n\` +
            \`Saldo: Rp\${economy.formatMoney(balance)}\`
        )
    }

    const result =
        economy.transfer(
            m.sender,
            target,
            amount
        )

    if (!result.ok) {
        return replyV1(
            \`❌ Saldo tidak cukup.\`
        )
    }

    return replyV1(
        \`✅ Transfer berhasil.\\n\\n\` +
        \`👤 Tujuan: @\${target.split('@')[0]}\\n\` +
        \`💰 Jumlah: Rp\${economy.formatMoney(amount)}\\n\` +
        \`💵 Sisa saldo: Rp\${economy.formatMoney(result.balance)}\`,
        { mentions: [target] }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:transfer",
  commands: ["transfer"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
