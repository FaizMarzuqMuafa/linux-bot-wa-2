import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "toko":
{
    const shop =
        economy.shop()

    let text =
        \`🛒 *ECONOMY SHOP*\\n\\n\`

    for (
        const [id, item]
        of Object.entries(shop)
    ) {
        text +=
            \`• \${id}\\n\` +
            \`  \${item.name}\\n\` +
            \`  Buy: Rp\${economy.formatMoney(item.price)}\\n\` +
            \`  Sell: Rp\${economy.formatMoney(item.sell)}\\n\\n\`
    }

    text +=
        \`Cara membeli:\\n\` +
        \`\${prefix}buy <item> <jumlah>\\n\\n\` +
        \`Contoh:\\n\` +
        \`\${prefix}buy bread 2\`

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:toko",
  commands: ["toko"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
