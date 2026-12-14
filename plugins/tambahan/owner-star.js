
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }const pluginConfig = {
    name: ['star', 'bintang'],
    alias: [],
    category: 'owner',
    description: 'Beri/hapus bintang pada pesan',
    usage: '.star (reply pesan) atau .star hapus (reply pesan)',
    example: '.star',
    isOwner: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    if (!m.quoted) {
        return m.reply(
            '⭐ *sᴛᴀʀ ᴍᴇssᴀɢᴇ*\n\n' +
            '> `.star` (reply pesan) — Beri bintang\n' +
            '> `.star hapus` (reply pesan) — Hapus bintang'
        )
    }

    const unstar = optionalChain([m, 'access', value => value.args, 'access', value => value[0], 'optionalAccess', value => value.toLowerCase, 'call', value => value()]) === 'hapus' || optionalChain([m, 'access', value => value.args, 'access', value => value[0], 'optionalAccess', value => value.toLowerCase, 'call', value => value()]) === 'unstar'
    const key = m.quoted.key

    try {
        await sock.chatModify({
            star: {
                messages: [{ id: key.id, fromMe: key.fromMe }],
                star: !unstar
            }
        }, m.chat)

        await m.react('⭐')
        return m.reply(
            unstar
                ? '❌ *Bintang dihapus dari pesan*'
                : '⭐ *Pesan ditandai bintang*'
        )
    } catch (err) {
        return m.reply(`❌ Gagal: ${err.message}`)
    }
}

export default createPortedPlugin({
  name: "tambahan:star",
  commands: ["star"],
  pluginConfig: { isOwner: true, isPremium: false, isGroup: false },
  handler
});
