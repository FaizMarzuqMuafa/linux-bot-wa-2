import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "merampok":
{
    if (!m.isGroup) {
        return replyV1(mess.group)
    }

    const target =
        m.mentionedJid?.[0]

    if (!target) {
        return replyV1(
            \`Contoh: \${prefix}rob @user\`
        )
    }

    const result =
        economy.rob(
            m.sender,
            target
        )

    if (!result.ok) {
        if (result.error === 'COOLDOWN') {
            return replyV1(
                \`⏳ Tunggu \${economy.msToText(result.remaining)}.\`
            )
        }

        if (result.error === 'SELF') {
            return replyV1(
                '❌ Tidak bisa merampok diri sendiri.'
            )
        }

        if (result.error === 'POOR') {
            return replyV1(
                '❌ Target terlalu miskin.'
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
            \`🔫 *PERAMPOKAN BERHASIL!*\\n\\n\` +
            \`💰 Kamu mendapatkan Rp\${economy.formatMoney(result.amount)}\`
        )
    }

    return replyV1(
        \`🚔 *PERAMPOKAN GAGAL!*\\n\\n\` +
        \`💸 Denda: Rp\${economy.formatMoney(result.fine)}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:merampok",
  commands: ["merampok"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
