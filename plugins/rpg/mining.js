import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mining":
{
    const result =
        economy.mining(
            m.sender
        )

    if (!result.ok) {
        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }

        if (result.error === 'TOOL') {
            return replyV1(
                \`⛏️ Kamu membutuhkan Pickaxe.\\n\` +
                \`Beli: \${prefix}buy pickaxe 1\`
            )
        }

        if (result.error === 'ENERGY') {
            return replyV1(
                '⚡ Energy tidak cukup.'
            )
        }
    }

    let text =
        \`⛏️ *MINING*\\n\\n\`

    for (
        const item
        of result.loot
    ) {
        text +=
            \`⛏️ \${item.item}: \${item.amount}\\n\`
    }

    text +=
        \`\\n🔧 Pickaxe tersisa: \${result.toolLeft}\`

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mining",
  commands: ["mining"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
