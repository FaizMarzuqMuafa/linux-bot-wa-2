import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "daily":
{
    const result = economy.daily(m.sender)

    if (!result.ok) {
        return replyV1('❌ Daily hari ini sudah diambil.')
    }

    return replyV1(
        \`🎁 *DAILY REWARD*\\n\\n\` +
        \`💰 Reward: Rp\${economy.formatMoney(result.reward)}\\n\` +
        \`🔥 Streak: \${result.streak} hari\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:daily",
  commands: ["daily"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
