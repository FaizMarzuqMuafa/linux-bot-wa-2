const { getDatabase } = require('../../src/lib/database')
const { PETS, RARITIES, FOODS, getPet, listByRarity, passiveText } = require('../../src/lib/petData')
const H = require('../../src/lib/petHelper')

const pluginConfig = {
    name: 'petshop',
    alias: ['tokopet', 'buypet', 'belipet'],
    category: 'rpg',
    description: 'Toko pet: beli pet, telur gacha, dan makanan pet',
    usage: '.petshop [common/uncommon] [halaman] | buy <id> | egg [premium] | food [makanan] [jumlah]',
    example: '.petshop buy cat',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 0,
    isEnabled: true
}

const PAGE_SIZE = 8

function shopList(rarity, page, prefix, koin) {
    const items = listByRarity(rarity).filter(p => p.shop)
    const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
    const pg = Math.min(Math.max(page, 1), pages)
    const r = RARITIES[rarity]
    let txt = `🏪 *ᴘᴇᴛ sʜᴏᴘ* ${r.icon} ${r.label} (${pg}/${pages})\n\n`
    txt += `╭┈┈⬡「 🐾 *ᴘᴇᴛs* 」\n`
    for (const p of items.slice((pg - 1) * PAGE_SIZE, pg * PAGE_SIZE)) {
        txt += `┃ ${p.icon} *${p.name}* — 💰 ${p.price.toLocaleString()}\n`
        txt += `┃    ⚔️${p.base.attack} 🛡️${p.base.defense} 🍀${p.base.luck} | ${passiveText(p)[0]}\n`
        txt += `┃    → \`${prefix}petshop buy ${p.id}\`\n┃\n`
    }
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    if (pages > 1) txt += `> Halaman lain: \`${prefix}petshop ${rarity} <1-${pages}>\`\n`
    txt += `💰 *Balance:* ${(koin || 0).toLocaleString()}`
    return txt
}

async function handler(m) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    if (!user) return m.reply(`❌ Data kamu belum terdaftar di database.`)

    if (!user.rpg) user.rpg = {}
    if (!user.inventory) user.inventory = {}

    const prefix = m.prefix || '.'
    const args = m.args || []
    const action = (args[0] || '').toLowerCase()

    // ── Menu utama ──
    if (!action) {
        let txt = `🏪 *ᴘᴇᴛ sʜᴏᴘ*\n\n> Beli pet untuk menemanimu berpetualang!\n\n`
        txt += `╭┈┈⬡「 🛒 *ᴍᴇɴᴜ* 」\n`
        txt += `┃ ⚪ \`${prefix}petshop common\` (${listByRarity('common').filter(p => p.shop).length} pet)\n`
        txt += `┃ 🟢 \`${prefix}petshop uncommon\` (${listByRarity('uncommon').filter(p => p.shop).length} pet)\n`
        txt += `┃ 🥚 \`${prefix}petshop egg\` — Telur gacha (${H.BALANCE.eggPrice.toLocaleString()})\n`
        txt += `┃ 🌟 \`${prefix}petshop egg premium\` — Telur premium (${H.BALANCE.premiumEggPrice.toLocaleString()})\n`
        txt += `┃ 🍖 \`${prefix}petshop food\` — Makanan pet\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        txt += `> Rare ke atas hanya dari telur, breeding, dan evolusi.\n`
        txt += `> Koleksi: \`${prefix}pet dex\`\n\n`
        txt += `💰 *Balance:* ${(user.koin || 0).toLocaleString()}`
        return m.reply(txt)
    }

    if (action === 'common' || action === 'uncommon') {
        return m.reply(shopList(action, parseInt(args[1]) || 1, prefix, user.koin))
    }

    // ── Beli pet ──
    if (action === 'buy') {
        const petKey = (args[1] || '').toLowerCase()
        if (!petKey) return m.reply(`❌ Pilih pet!\n\n> Contoh: \`${prefix}petshop buy cat\``)

        const d = getPet(petKey)
        if (!d || !d.shop) return m.reply(`❌ Pet tidak dijual! Lihat \`${prefix}petshop common\` atau \`${prefix}petshop uncommon\``)
        if (!H.canReceivePet(user)) {
            return m.reply(`❌ Storage pet penuh (${H.BALANCE.storageMax})! Jual pet lewat \`${prefix}pet sell\`.`)
        }
        if ((user.koin || 0) < d.price) {
            return m.reply(
                `❌ *ʙᴀʟᴀɴᴄᴇ ᴋᴜʀᴀɴɢ*\n\n> Harga: ${d.price.toLocaleString()}\n> Balance: ${(user.koin || 0).toLocaleString()}`
            )
        }

        user.koin -= d.price
        const res = H.givePet(user, petKey)
        H.saveDb(db)

        return m.reply(
            `🎉 *ᴘᴇᴛ ᴅɪʙᴇʟɪ!*\n\n` +
            `╭┈┈⬡「 🐾 *ɴᴇᴡ ᴘᴇᴛ* 」\n` +
            `┃ 🏷️ Nama: *${res.pet.name}*\n` +
            `┃ ${d.icon} Jenis: *${d.name}*\n` +
            `┃ ${RARITIES[d.rarity].icon} Rarity: *${RARITIES[d.rarity].label}*\n` +
            `┃ 💰 Harga: *-${d.price.toLocaleString()}*\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            (res.where === 'storage'
                ? `> Kamu sudah punya pet aktif, jadi pet baru masuk *storage*. Tukar dengan \`${prefix}pet switch\`.`
                : `> Gunakan \`${prefix}pet\` untuk melihat status pet!`)
        )
    }

    // ── Telur gacha ──
    if (action === 'egg' || action === 'telur') {
        const premium = ['premium', 'prem', 'p'].includes((args[1] || '').toLowerCase())
        const price = premium ? H.BALANCE.premiumEggPrice : H.BALANCE.eggPrice

        if (!H.canReceivePet(user)) {
            return m.reply(`❌ Storage pet penuh (${H.BALANCE.storageMax})! Jual pet lewat \`${prefix}pet sell\`.`)
        }
        if ((user.koin || 0) < price) {
            return m.reply(
                `❌ *ʙᴀʟᴀɴᴄᴇ ᴋᴜʀᴀɴɢ*\n\n> Harga: ${price.toLocaleString()}\n> Balance: ${(user.koin || 0).toLocaleString()}`
            )
        }

        user.koin -= price
        const id = H.rollEgg(premium)
        const res = H.givePet(user, id)
        H.saveDb(db)

        const d = getPet(id)
        const r = RARITIES[d.rarity]
        const hot = ['epic', 'legendary', 'mythic', 'divine'].includes(d.rarity)
        let txt = `${premium ? '🌟' : '🥚'} *ᴛᴇʟᴜʀ ᴍᴇɴᴇᴛᴀs!*\n\n`
        txt += `╭┈┈⬡「 🐾 *ʜᴀsɪʟ* 」\n`
        txt += `┃ ${d.icon} *${d.name}*\n`
        txt += `┃ ${r.icon} Rarity: *${r.label}* ${hot ? '🎉' : ''}\n`
        txt += `┃ ⚔️${d.base.attack} 🛡️${d.base.defense} 🍀${d.base.luck}\n`
        for (const line of passiveText(d)) txt += `┃ ${line}\n`
        txt += `┃ 💰 Harga: *-${price.toLocaleString()}*\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        txt += res.where === 'storage' ? `> Masuk *storage* (pet aktif sudah ada).` : `> Jadi pet aktifmu!`
        return m.reply(txt)
    }

    // ── Makanan ──
    if (action === 'food' || action === 'makanan') {
        const key = (args[1] || '').toLowerCase()
        if (!key) {
            let txt = `🍖 *ᴍᴀᴋᴀɴᴀɴ ᴘᴇᴛ*\n\n╭┈┈⬡「 🛒 *ᴅɪᴊᴜᴀʟ* 」\n`
            for (const [k, f] of Object.entries(FOODS)) {
                if (!f.price) continue
                txt += `┃ ${f.icon} ${f.name} — 💰 ${f.price} (🍖+${f.hunger}, ✨+${f.exp})\n`
                txt += `┃    → \`${prefix}petshop food ${k} <jumlah>\`\n`
            }
            txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
            txt += `> Makanan gratis juga bisa dari hasil memancing, berladang, dan menebang kayu.\n`
            txt += `💰 *Balance:* ${(user.koin || 0).toLocaleString()}`
            return m.reply(txt)
        }
        const f = FOODS[key]
        if (!f || !f.price) return m.reply(`❌ Makanan itu tidak dijual! Lihat \`${prefix}petshop food\``)
        const qty = Math.max(1, Math.min(parseInt(args[2]) || 1, 100))
        const total = f.price * qty
        if ((user.koin || 0) < total) {
            return m.reply(`❌ Balance kurang! Butuh ${total.toLocaleString()}, kamu punya ${(user.koin || 0).toLocaleString()}`)
        }
        user.koin -= total
        user.inventory[key] = (user.inventory[key] || 0) + qty
        H.saveDb(db)
        return m.reply(`✅ Beli ${f.icon} *${f.name}* x${qty}\n\n> 💰 -${total.toLocaleString()}\n> Beri makan: \`${prefix}pet feed ${key}\``)
    }

    return m.reply(`❌ Perintah tidak dikenal. Ketik \`${prefix}petshop\` untuk menu.`)
}

module.exports = {
    config: pluginConfig,
    handler
}