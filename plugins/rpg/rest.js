import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "rest":
{
    const result =
        economy.rest(
            m.sender
        )

    if (!result.ok) {
        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }

        if (result.error === 'FULL') {
            return replyV1(
                '⚡ Energy sudah penuh.'
            )
        }
    }

    return replyV1(
        \`🛌 Beristirahat...\\n\\n\` +
        \`⚡ Energy +\${result.restored}\\n\` +
        \`⚡ Sekarang: \${result.energy}/100\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:rest",
  commands: ["rest"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
