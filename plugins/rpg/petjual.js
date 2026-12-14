const { getDatabase } = require('../../src/lib/database')
const { RARITIES, getPet } = require('../../src/lib/petData')
const H = require('../../src/lib/petHelper')

const pluginConfig = {
    name: 'petjual',
    alias: ['jualpet', 'sellpet'],
    category: 'rpg',
    description: 'Jual pet dari storage ke toko (satuan atau massal per rarity)',
    usage: '.petjual | .petjual <no> ya | .petjual semua <rarity> ya | .petjual aktif ya',
    example: '.petjual 2 ya',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 0,
    isEnabled: true
}

// jual massal hanya untuk rarity ini (epic ke atas harus dijual satuan)
const BULK_OK = ['common', 'uncommon', 'rare']

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    if (!user) return m.reply(`❌ Data kamu belum terdaftar di database.`)
    if (!user.rpg) user.rpg = {}
    if (!user.rpg.petStorage) user.rpg.petStorage = []

    const prefix = m.prefix || '.'
    const args = (m.args || []).map(a => String(a).toLowerCase())
    const st = user.rpg.petStorage
    const confirmed = args.includes('ya')

    // ── Daftar pet di storage + harga jual ──
    if (args.length === 0) {
        if (st.length === 0) {
            const ap = H.getActivePet(user)
            if (!ap) return m.reply(`📦 Kamu belum punya pet untuk dijual.`)
            const ad = getPet(ap.type)
            return m.reply(
                `📦 Storage pet kosong.\n\n> Kamu hanya punya 1 pet, yaitu pet aktif: ${ad.icon} *${ap.name}* Lv.${ap.level} (💰 ${H.sellValue(ap).toLocaleString()})\n\n` +
                `Mau dijual juga? \`${prefix}petjual aktif ya\``
            )
        }
        let txt = `💰 *ᴊᴜᴀʟ ᴘᴇᴛ*\n\n`
        st.forEach((p, i) => {
            const d = getPet(p.type)
            if (!d) return
            txt += `*${i + 1}.* ${d.icon} ${p.name} Lv.${p.level} ${RARITIES[d.rarity].icon} — 💰 ${H.sellValue(p).toLocaleString()}\n`
        })
        txt += `\n> Jual satu: \`${prefix}petjual <no> ya\`\n`
        txt += `> Jual massal: \`${prefix}petjual semua <common/uncommon/rare> ya\`\n`
        txt += `> Pet aktif tidak ikut dijual.`
        return m.reply(txt)
    }

    // ── Jual massal per rarity ──
    if (args[0] === 'semua' || args[0] === 'all') {
        const rarity = args[1]
        if (!BULK_OK.includes(rarity)) {
            return m.reply(`❌ Jual massal hanya untuk: ${BULK_OK.join(', ')}.\n\n> Contoh: \`${prefix}petjual semua common ya\``)
        }
        const targets = st.filter(p => getPet(p.type)?.rarity === rarity)
        if (targets.length === 0) return m.reply(`❌ Tidak ada pet ${RARITIES[rarity].label} di storage.`)
        const total = targets.reduce((sum, p) => sum + H.sellValue(p), 0)
        if (!confirmed) {
            return m.reply(
                `💰 *ᴊᴜᴀʟ ᴍᴀssᴀʟ?*\n\n> ${targets.length} pet ${RARITIES[rarity].icon} ${RARITIES[rarity].label}\n> Total: *${total.toLocaleString()}*\n\n` +
                `Konfirmasi: \`${prefix}petjual semua ${rarity} ya\``
            )
        }
        user.rpg.petStorage = st.filter(p => getPet(p.type)?.rarity !== rarity)
        user.koin = (user.koin || 0) + total
        H.saveDb(db)
        return m.reply(`✅ *${targets.length} pet* ${RARITIES[rarity].label} terjual!\n\n> 💰 +${total.toLocaleString()} koin`)
    }

    // ── Jual pet aktif (harus eksplisit) ──
    if (args[0] === 'aktif') {
        const ap = H.getActivePet(user)
        if (!ap) return m.reply(`❌ Kamu tidak punya pet aktif.`)
        const ad = getPet(ap.type)
        const val = H.sellValue(ap)
        if (!confirmed) {
            return m.reply(
                `💰 *ᴊᴜᴀʟ ᴘᴇᴛ ᴀᴋᴛɪꜰ?*\n\n> ${ad.icon} ${ap.name} Lv.${ap.level} ${RARITIES[ad.rarity].icon}\n> Harga jual: *${val.toLocaleString()}*\n\n` +
                `⚠️ Setelah dijual kamu tidak punya pet aktif sampai membeli/mendapat pet baru.\n` +
                `Konfirmasi: \`${prefix}petjual aktif ya\``
            )
        }
        user.rpg.pet = null
        user.koin = (user.koin || 0) + val
        H.saveDb(db)
        return m.reply(`✅ ${ad.icon} *${ap.name}* terjual!\n\n> 💰 +${val.toLocaleString()} koin\n> Cari pet baru di \`${prefix}petshop\``)
    }

    // ── Jual satu ──
    const idx = parseInt(args[0]) - 1
    if (isNaN(idx) || idx < 0 || idx >= st.length) {
        return m.reply(`❌ Nomor tidak valid! Lihat daftar: \`${prefix}petjual\``)
    }
    const p = st[idx]
    const d = getPet(p.type)
    const value = H.sellValue(p)
    if (!confirmed) {
        return m.reply(
            `💰 *ᴊᴜᴀʟ ᴘᴇᴛ?*\n\n> ${d.icon} ${p.name} Lv.${p.level} ${RARITIES[d.rarity].icon}\n> Harga jual: *${value.toLocaleString()}*\n\n` +
            `Konfirmasi: \`${prefix}petjual ${idx + 1} ya\``
        )
    }
    st.splice(idx, 1)
    user.koin = (user.koin || 0) + value
    H.saveDb(db)
    return m.reply(`✅ ${d.icon} *${p.name}* terjual!\n\n> 💰 +${value.toLocaleString()} koin`)
}

module.exports = {
    config: pluginConfig,
    handler
}