import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "weekly":
{
    const result = economy.weekly(m.sender)

    if (!result.ok) {
        return replyV1('❌ Weekly minggu ini sudah diambil.')
    }

    return replyV1(
        \`🎁 *WEEKLY REWARD*\\n\\n\` +
        \`💰 Reward: Rp\${economy.formatMoney(result.reward)}\\n\` +
        \`🔥 Streak: \${result.streak} minggu\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:weekly",
  commands: ["weekly"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
