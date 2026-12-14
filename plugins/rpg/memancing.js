import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "memancing":
{
    const result =
        economy.fishing(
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
                \`🎣 Kamu membutuhkan Fishing Rod.\\n\` +
                \`Beli: \${prefix}buy fishingrod 1\`
            )
        }

        if (result.error === 'ENERGY') {
            return replyV1(
                '⚡ Energy tidak cukup.'
            )
        }
    }

    let text =
        \`🎣 *FISHING*\\n\\n\`

    if (!result.loot.length) {
        text += '❌ Tidak mendapatkan apa-apa.'
    } else {
        for (
            const item
            of result.loot
        ) {
            text +=
                \`🐟 \${item.item}: \${item.amount}\\n\`
        }
    }

    text +=
        \`\\n🔧 Rod tersisa: \${result.toolLeft} penggunaan\`

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:memancing",
  commands: ["memancing"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
