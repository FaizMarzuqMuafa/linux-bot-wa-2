import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jual":
{
    const item =
        args[0]

    const amount =
        Math.max(
            1,
            parseInt(args[1] || '1')
        )

    const result =
        economy.sell(
            m.sender,
            item,
            amount
        )

    if (!result.ok) {
        if (result.error === 'ITEM') {
            return replyV1(
                \`❌ Item tidak bisa dijual.\`
            )
        }

        if (result.error === 'INVENTORY') {
            return replyV1(
                '❌ Jumlah item tidak mencukupi.'
            )
        }
    }

    return replyV1(
        \`✅ Item berhasil dijual.\\n\\n\` +
        \`📦 Item: \${item}\\n\` +
        \`🔢 Jumlah: \${amount}\\n\` +
        \`💰 Dapat: Rp\${economy.formatMoney(result.total)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jual",
  commands: ["jual"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
