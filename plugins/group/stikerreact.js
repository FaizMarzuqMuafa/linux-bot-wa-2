const pluginConfig = {
    name: 'stikerreact',
    alias: ['reactstiker', 'autosreact', 'sreact'],
    category: 'group',
    description: 'Atur react stiker otomatis di pesan command',
    usage: '.stikerreact <on/off> | .stikerreact global <on/off> | .stikerreact sprem <on/off>',
    example: '.stikerreact off',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    isAdmin: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock, db }) {
    const args = (m.args || []).map(a => a.toLowerCase())
    const action = args[0]
    const sub = args[1]

    const globalOn = db.setting('stikerReact') !== false  // default nyala
    const group = m.isGroup ? (db.getGroup(m.chat) || {}) : {}
    const groupOn = group.reactcmd !== 'off'              // default nyala
    const premOn = group.reactcmdPrem === 'on'            // default mati
    const flag = (b) => (b ? '✅ Aktif' : '❌ Nonaktif')

    // ── Status ──
    if (!action) {
        return m.reply(
            `╭┈┈⬡ *sᴛɪᴋᴇʀ ʀᴇᴀᴄᴛ* ⬡\n` +
            `┊ Global: *${flag(globalOn)}*\n` +
            (m.isGroup
                ? `┊ Grup ini: *${flag(groupOn)}*\n` +
                  `┊ Stiker premium: *${flag(premOn)}*\n`
                : '') +
            `┊ Bot nge-react stiker acak (koleksi SRT) ke tiap pesan command~ 🌸\n` +
            `┊\n` +
            `┊ \`${m.prefix}stikerreact on/off\` — per grup (admin)\n` +
            `┊ \`${m.prefix}stikerreact global on/off\` — global (owner)\n` +
            `┊ \`${m.prefix}stikerreact sprem on/off\` — premium per grup (owner)\n` +
            `╰┈┈┈┈┈┈┈┈⬡`
        )
    }

    // ── Owner: global on/off ──
    if (action === 'global') {
        if (!m.isOwner) {
            return m.reply(`❌ Pengaturan *global* cuma bisa dipakai owner.`)
        }
        if (sub !== 'on' && sub !== 'off') {
            return m.reply(`❌ Gunakan: \`${m.prefix}stikerreact global on\` atau \`${m.prefix}stikerreact global off\``)
        }
        const val = sub === 'on'
        if (globalOn === val) {
            return m.reply(`ℹ️ React stiker global sudah *${val ? 'aktif' : 'nonaktif'}*.`)
        }
        db.setting('stikerReact', val)
        return m.reply(
            val
                ? `✅ *ʀᴇᴀᴄᴛ sᴛɪᴋᴇʀ ɢʟᴏʙᴀʟ ᴀᴋᴛɪғ*\n\n> Bot react stiker lagi di semua chat (kecuali grup yang dimatiin admin)~ ⭐`
                : `❌ *ʀᴇᴀᴄᴛ sᴛɪᴋᴇʀ ɢʟᴏʙᴀʟ ɴᴏɴᴀᴋᴛɪғ*\n\n> Bot nggak react stiker di chat mana pun~ 🌙`
        )
    }

    // ── Owner: sprem per grup ──
    if (action === 'sprem') {
        if (!m.isGroup) {
            return m.reply(`❌ Stiker premium diatur per grup, jadi pakai di dalam grup ya.`)
        }
        if (!m.isOwner) {
            return m.reply(`❌ Pengaturan *sprem* cuma bisa dipakai owner.`)
        }
        if (sub !== 'on' && sub !== 'off') {
            return m.reply(`❌ Gunakan: \`${m.prefix}stikerreact sprem on\` atau \`${m.prefix}stikerreact sprem off\``)
        }
        if ((sub === 'on') === premOn) {
            return m.reply(`ℹ️ Stiker premium sudah *${premOn ? 'aktif' : 'nonaktif'}* di grup ini.`)
        }
        db.setGroup(m.chat, { ...group, reactcmdPrem: sub })
        return m.reply(
            sub === 'on'
                ? `✅ *sᴛɪᴋᴇʀ ᴘʀᴇᴍɪᴜᴍ ᴀᴋᴛɪғ*\n\n> React stiker di grup ini sekarang dikirim sebagai stiker premium~ ⭐`
                : `❌ *sᴛɪᴋᴇʀ ᴘʀᴇᴍɪᴜᴍ ɴᴏɴᴀᴋᴛɪғ*\n\n> React stiker di grup ini balik jadi stiker biasa~ 🌙`
        )
    }

    // ── Admin: on/off per grup ──
    if (action === 'on' || action === 'off') {
        if (!m.isGroup) {
            return m.reply(`❌ On/off per grup cuma bisa di dalam grup.\n> Buat global (owner): \`${m.prefix}stikerreact global on/off\``)
        }
        if (!m.isAdmin && !m.isOwner) {
            return m.reply(`❌ Cuma admin grup yang bisa atur ini.`)
        }
        if ((action === 'on') === groupOn) {
            return m.reply(`ℹ️ React stiker sudah *${groupOn ? 'aktif' : 'nonaktif'}* di grup ini.`)
        }

        db.setGroup(m.chat, { ...group, reactcmd: action })
        return m.reply(
            action === 'on'
                ? `✅ *sᴛɪᴋᴇʀ ʀᴇᴀᴄᴛ ᴀᴋᴛɪғ*\n\n> Bot bakal react stiker ke tiap command di grup ini~ ⭐` +
                  (globalOn ? '' : `\n> ⚠️ Tapi global lagi dimatiin owner, jadi belum jalan.`)
                : `❌ *sᴛɪᴋᴇʀ ʀᴇᴀᴄᴛ ɴᴏɴᴀᴋᴛɪғ*\n\n> Bot nggak bakal react stiker lagi di grup ini~ 🌙`
        )
    }

    return m.reply(
        `❌ Gunakan: \`${m.prefix}stikerreact on/off\`, \`${m.prefix}stikerreact global on/off\`, atau \`${m.prefix}stikerreact sprem on/off\``
    )
}

module.exports = { config: pluginConfig, handler }