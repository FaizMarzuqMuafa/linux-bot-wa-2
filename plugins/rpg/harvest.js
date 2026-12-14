import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "harvest":
{
    const result =
        economy.harvest(
            m.sender
        )

    if (!result.ok) {
        return replyV1(
            '🌾 Belum ada tanaman yang siap dipanen.'
        )
    }

    return replyV1(
        \`🌾 *PANEN BERHASIL!*\\n\\n\` +
        \`🌾 Gandum: \${result.amount}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:harvest",
  commands: ["harvest"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
