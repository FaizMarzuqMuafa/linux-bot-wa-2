import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "monthly":
{
    const result = economy.monthly(m.sender)

    if (!result.ok) {
        return replyV1('❌ Monthly bulan ini sudah diambil.')
    }

    return replyV1(
        \`🎁 *MONTHLY REWARD*\\n\\n\` +
        \`💰 Reward: Rp\${economy.formatMoney(result.reward)}\\n\` +
        \`🔥 Streak: \${result.streak} bulan\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:monthly",
  commands: ["monthly"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
