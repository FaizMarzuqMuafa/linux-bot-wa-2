import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "missions":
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
  name: "command:missions",
  commands: ["missions"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
