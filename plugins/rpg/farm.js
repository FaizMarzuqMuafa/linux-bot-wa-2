import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "farm":
{
    const f =
        economy.farmStatus(
            m.sender
        )

    return replyV1(
        \`🌾 *FARM*\\n\\n\` +
        \`🌱 Total plot: \${f.plots}\\n\` +
        \`🌿 Sedang ditanam: \${f.planted}\\n\` +
        \`✅ Siap panen: \${f.ready}\\n\\n\` +
        \`\${prefix}tanam <jumlah>\\n\` +
        \`\${prefix}panen\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:farm",
  commands: ["farm"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
