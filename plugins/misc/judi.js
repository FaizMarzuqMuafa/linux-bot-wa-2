import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "judi":
{
    if (!args[0]) {
        return replyV1(
            \`🎰 *JUDI VIRTUAL*\\n\\n\` +
            \`Cara:\\n\` +
            \`\${prefix}judi <jumlah>\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}judi 1000\\n\` +
            \`\${prefix}judi 10k\\n\` +
            \`\${prefix}judi all\`
        )
    }

    const balance =
        judi.getBalance(m.sender)

    const bet =
        judi.parseAmount(
            args[0],
            balance
        )

    if (!bet) {
        return replyV1(
            \`❌ Jumlah taruhan tidak valid.\\n\\n\` +
            \`Saldo kamu: Rp\${judi.formatMoney(balance)}\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}judi 1000\\n\` +
            \`\${prefix}judi 10k\\n\` +
            \`\${prefix}judi all\`
        )
    }

    const result =
        judi.playSolo(
            m.sender,
            bet
        )

    if (!result.ok) {
        return replyV1(
            \`❌ Saldo tidak mencukupi.\\n\\n\` +
            \`Saldo: Rp\${judi.formatMoney(result.balance)}\`
        )
    }

    if (result.win) {
        return replyV1(
            \`🎰 *JUDI*\\n\\n\` +
            \`🎉 *MENANG!*\\n\\n\` +
            \`Taruhan : Rp\${judi.formatMoney(bet)}\\n\` +
            \`Profit  : +Rp\${judi.formatMoney(result.profit)}\\n\` +
            \`Saldo   : Rp\${judi.formatMoney(result.balance)}\`
        )
    }

    return replyV1(
        \`🎰 *JUDI*\\n\\n\` +
        \`💀 *KALAH!*\\n\\n\` +
        \`Taruhan : Rp\${judi.formatMoney(bet)}\\n\` +
        \`Rugi    : -Rp\${judi.formatMoney(bet)}\\n\` +
        \`Saldo   : Rp\${judi.formatMoney(result.balance)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:judi",
  commands: ["judi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
