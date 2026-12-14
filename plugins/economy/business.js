import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "business":
{
    const businesses =
        economy.businessList()

    let text =
        \`🏢 *BUSINESS*\\n\\n\`

    for (
        const [id, data]
        of Object.entries(businesses)
    ) {
        text +=
            \`🏢 \${id}\\n\` +
            \`Harga: Rp\${economy.formatMoney(data.price)}\\n\` +
            \`Income: Rp\${economy.formatMoney(data.min)} - Rp\${economy.formatMoney(data.max)}\\n\\n\`
    }

    text +=
        \`\${prefix}belibisnis <nama>\\n\` +
        \`\${prefix}claimbisnis\`

    return replyV1(text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:business",
  commands: ["business"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
