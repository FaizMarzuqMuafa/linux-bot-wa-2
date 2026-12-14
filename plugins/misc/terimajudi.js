import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

// Pasangan dari .judipvp dan .tolakjudi: yang ditantang mengetik .terimajudi untuk menerima.
// judi.acceptPvp sudah ada di library/judi.js, hanya commandnya yang belum pernah didaftarkan.
export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "terimajudi":
{
    if (!m.isGroup) {
        return replyV1('❌ Judi PvP hanya bisa digunakan di grup.')
    }

    const result = judi.acceptPvp(m.chat, m.sender)

    if (!result.ok) {
        if (result.error === 'CHALLENGER_FUNDS') {
            return replyV1('❌ Saldo penantang tidak cukup lagi, tantangan dibatalkan.')
        }
        if (result.error === 'TARGET_FUNDS') {
            return replyV1(\`❌ Saldo kamu tidak cukup untuk taruhan Rp\${judi.formatMoney(result.bet)}.\\n\\nSaldo kamu: Rp\${judi.formatMoney(result.balance)}\`)
        }
        return replyV1('❌ Tidak ada tantangan Judi PvP yang menunggu kamu.')
    }

    const winnerTag = '@' + result.winner.split('@')[0]
    const loserTag = '@' + result.loser.split('@')[0]

    return conn.sendMessage(
        m.chat,
        {
            text:
                \`🎰 *HASIL JUDI PVP*\\n\\n\` +
                \`🏆 Pemenang: \${winnerTag}\\n\` +
                \`💀 Kalah: \${loserTag}\\n\\n\` +
                \`💰 Taruhan: Rp\${judi.formatMoney(result.bet)}\\n\` +
                \`🎁 Hadiah: Rp\${judi.formatMoney(result.pot)}\`,
            mentions: [result.winner, result.loser]
        },
        { quoted: m }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:terimajudi",
  commands: ["terimajudi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
