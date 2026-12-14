import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "berburu":
{
    const result =
        economy.hunting(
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

    if (result.success) {
        return replyV1(
            \`🏹 *BERBURU BERHASIL!*\\n\\n\` +
            \`🥩 Daging: \${result.amount}\`
        )
    }

    return replyV1(
        '🏹 Kamu pulang tanpa hasil.'
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:berburu",
  commands: ["berburu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
