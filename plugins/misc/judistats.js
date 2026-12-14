import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "judistats":
{
    const stats =
        judi.stats(m.sender)

    const profitText =
        stats.profit >= 0
            ? \`+Rp\${judi.formatMoney(stats.profit)}\`
            : \`-Rp\${judi.formatMoney(Math.abs(stats.profit))}\`

    return replyV1(
        \`🎰 *JUDI STATS*\\n\\n\` +
        \`🎮 Main   : \${stats.played}\\n\` +
        \`🏆 Menang : \${stats.wins}\\n\` +
        \`💀 Kalah  : \${stats.losses}\\n\` +
        \`💰 Profit : \${profitText}\\n\` +
        \`💵 Saldo  : Rp\${judi.formatMoney(stats.balance)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:judistats",
  commands: ["judistats"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
