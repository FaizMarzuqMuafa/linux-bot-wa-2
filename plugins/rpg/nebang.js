import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nebang":
{
    const result =
        economy.chopping(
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
                \`🪓 Kamu membutuhkan Axe.\\n\` +
                \`Beli: \${prefix}buy axe 1\`
            )
        }

        if (result.error === 'ENERGY') {
            return replyV1(
                '⚡ Energy tidak cukup.'
            )
        }
    }

    return replyV1(
        \`🪓 *NEBANG*\\n\\n\` +
        result.loot.map(
            x =>
                \`🌳 \${x.item}: \${x.amount}\`
        ).join('\\n') +
        \`\\n\\n🔧 Axe tersisa: \${result.toolLeft}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nebang",
  commands: ["nebang"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
