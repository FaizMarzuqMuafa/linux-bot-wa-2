import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "scavenge":
{
    const result =
        economy.scavenge(
            m.sender
        )

    if (!result.ok) {
        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }

        if (result.error === 'ENERGY') {
            return replyV1(
                '⚡ Energy tidak cukup.'
            )
        }
    }

    return replyV1(
        \`🗑️ *NYAMPAH*\\n\\n\` +
        \`Kamu menemukan:\\n\` +
        \`📦 \${result.item}: \${result.amount}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:scavenge",
  commands: ["scavenge"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
