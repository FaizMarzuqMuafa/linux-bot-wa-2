import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "inv":
{
    const inv =
        economy.getInventory(
            m.sender
        )

    let text =
        \`🎒 *INVENTORY*\\n\\n\`

    const items =
        Object.entries(
            inv.items
        )

    if (!items.length) {
        text += \`📦 Inventory kosong.\\n\\n\`
    } else {
        for (
            const [id, amount]
            of items
        ) {
            const data =
                economy.SELLABLE[id] ||
                economy.SHOP[id]

            text +=
                \`• \${data?.name || id}: \${amount}\\n\`
        }

        text += '\\n'
    }

    text +=
        \`🔧 *TOOL CHARGES*\\n\` +
        \`⛏️ Pickaxe: \${inv.tools.pickaxe}\\n\` +
        \`🎣 Fishing Rod: \${inv.tools.fishingrod}\\n\` +
        \`🪓 Axe: \${inv.tools.axe}\`

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:inv",
  commands: ["inv"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
