import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "leaderboard":
{
    const list =
        economy.leaderboard(10)

    let text =
        \`🏆 *TOP ECONOMY*\\n\\n\`

    list.forEach(
        (user, index) => {
            text +=
                \`\${index + 1}. @\${user.jid.split('@')[0]}\\n\` +
                \`   💰 Rp\${economy.formatMoney(user.total)}\\n\` +
                \`   ⭐ Level \${user.level}\\n\\n\`
        }
    )

    return conn.sendMessage(
        m.chat,
        {
            text,
            mentions:
                list.map(
                    x => x.jid
                )
        },
        {
            quoted: m
        }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:leaderboard",
  commands: ["leaderboard"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
