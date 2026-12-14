import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mission":
{
    const mission =
        economy.getMission(
            m.sender
        )

    return replyV1(
        \`📜 *DAILY MISSION*\\n\\n\` +
        \`🎯 Tugas: \${mission.type}\\n\` +
        \`📊 Progress: \${mission.progress}/\${mission.target}\\n\` +
        \`💰 Reward: Rp\${economy.formatMoney(mission.reward)}\\n\\n\` +
        (mission.claimed
            ? '✅ Sudah diklaim.'
            : \`\${prefix}claimmisi\`)
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mission",
  commands: ["mission"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
