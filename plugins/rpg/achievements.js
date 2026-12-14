import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "achievements":
{
    const achievements =
        economy.getAchievements(
            m.sender
        )

    let text =
        \`🏆 *ACHIEVEMENTS*\\n\\n\`

    for (
        const a
        of achievements
    ) {
        text +=
            \`\${a.unlocked ? '✅' : '🔒'} *\${a.name}*\\n\` +
            \`↳ \${a.description}\\n\` +
            \`↳ Reward: Rp\${economy.formatMoney(a.reward)}\\n\\n\`
    }

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:achievements",
  commands: ["achievements"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
