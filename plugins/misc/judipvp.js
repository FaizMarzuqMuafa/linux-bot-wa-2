import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "judipvp":
{
    if (!m.isGroup) {
        return replyV1(
            '❌ Fitur Judi PvP hanya bisa digunakan di grup.'
        )
    }

    const target =
        m.mentionedJid?.[0]

    if (!target) {
        return replyV1(
            \`🎰 *JUDI PVP*\\n\\n\` +
            \`Tag lawan yang ingin ditantang.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}judipvp @user 10k\`
        )
    }

    if (target === m.sender) {
        return replyV1(
            '❌ Kamu tidak bisa menantang diri sendiri.'
        )
    }

    const betArg =
        args.find(arg =>
            /^(all|semua|\\d+(?:\\.\\d+)?[kmb]?)$/i
                .test(String(arg))
        )

    if (!betArg) {
        return replyV1(
            \`❌ Masukkan jumlah taruhan.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}judipvp @user 10k\`
        )
    }

    const balance =
        judi.getBalance(m.sender)

    const bet =
        judi.parseAmount(
            betArg,
            balance
        )

    if (!bet) {
        return replyV1(
            \`❌ Taruhan tidak valid atau saldo tidak cukup.\\n\\n\` +
            \`Saldo kamu: Rp\${judi.formatMoney(balance)}\`
        )
    }

    const result =
        judi.createPvp(
            m.chat,
            m.sender,
            target,
            bet
        )

    if (!result.ok) {
        if (result.error === 'BUSY') {
            return replyV1(
                '❌ Salah satu pemain sedang mempunyai tantangan Judi PvP.'
            )
        }

        if (result.error === 'BALANCE') {
            return replyV1(
                \`❌ Saldo tidak cukup.\\n\\n\` +
                \`Saldo: Rp\${judi.formatMoney(result.balance)}\`
            )
        }

        return replyV1(
            '❌ Gagal membuat tantangan Judi PvP.'
        )
    }

    await conn.sendMessage(
        m.chat,
        {
            text:
                \`🎰 *JUDI PVP*\\n\\n\` +
                \`👤 Penantang: @\${m.sender.split('@')[0]}\\n\` +
                \`🎯 Lawan: @\${target.split('@')[0]}\\n\` +
                \`💰 Taruhan: Rp\${judi.formatMoney(bet)}\\n\\n\` +
                \`@\${target.split('@')[0]}, kamu ditantang!\\n\\n\` +
                \`Ketik:\\n\` +
                \`\${prefix}terimajudi\\n\` +
                \`untuk menerima.\\n\\n\` +
                \`\${prefix}tolakjudi\\n\` +
                \`untuk menolak.\`,
            mentions: [
                m.sender,
                target
            ]
        },
        {
            quoted: m
        }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:judipvp",
  commands: ["judipvp"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
