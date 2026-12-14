import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "claimmisi":
{
    const result =
        economy.claimMission(
            m.sender
        )

    if (!result.ok) {
        if (result.error === 'CLAIMED') {
            return replyV1(
                '✅ Mission hari ini sudah diklaim.'
            )
        }

        return replyV1(
            \`❌ Mission belum selesai.\\n\` +
            \`Progress: \${result.progress}/\${result.target}\`
        )
    }

    return replyV1(
        \`🎉 *MISSION COMPLETED!*\\n\\n\` +
        \`💰 Reward: Rp\${economy.formatMoney(result.reward)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:claimmisi",
  commands: ["claimmisi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
