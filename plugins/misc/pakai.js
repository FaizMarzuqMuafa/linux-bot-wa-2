import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pakai":
{
    const item =
        args[0]

    const amount =
        Math.max(
            1,
            parseInt(args[1] || '1')
        )

    const result =
        economy.useItem(
            m.sender,
            item,
            amount
        )

    if (!result.ok) {
        if (result.error === 'NOT_USABLE') {
            return replyV1(
                '❌ Item tersebut tidak bisa digunakan.'
            )
        }

        if (result.error === 'INVENTORY') {
            return replyV1(
                '❌ Item tidak ada di inventory.'
            )
        }

        if (result.error === 'FULL_ENERGY') {
            return replyV1(
                '⚡ Energy kamu sudah penuh.'
            )
        }
    }

    return replyV1(
        \`🍴 Berhasil menggunakan \${item}.\\n\\n\` +
        \`⚡ Energy +\${result.energy}\\n\` +
        \`⚡ Energy sekarang: \${result.current}/100\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pakai",
  commands: ["pakai"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
