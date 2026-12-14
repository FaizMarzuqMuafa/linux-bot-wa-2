const { getDatabase } = require('../../src/lib/database')
const { PETS, RARITIES, ACTIVITIES, ELEMENTS, FOODS, getPet, listByRarity, passiveText } = require('../../src/lib/petData')
const H = require('../../src/lib/petHelper')

const pluginConfig = {
    name: 'pet',
    alias: ['mypet', 'hewanku', 'peliharaan', 'pets'],
    category: 'rpg',
    description: 'Kelola pet: status, feed, play, train, evolve, storage, switch, dex',
    usage: '.pet <status/feed/play/train/rename/evolve/storage/switch/sell/dex/info>',
    example: '.pet status',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 2,
    energi: 0,
    isEnabled: true
}

const TRAIN_CD = 3 * 60 * 1000
const PLAY_CD = 10 * 60 * 1000

function fmtTime(ms) {
    const s = Math.ceil(ms / 1000)
    const mnt = Math.floor(s / 60)
    return mnt > 0 ? `${mnt} menit ${s % 60} detik` : `${s} detik`
}

function helpText(prefix) {
    return `🐾 *ᴘᴇᴛ ᴄᴏᴍᴍᴀɴᴅ*\n\n` +
        `╭┈┈⬡「 📋 *ᴍᴇɴᴜ* 」\n` +
        `┃ ${prefix}pet status\n` +
        `┃ ${prefix}pet feed <makanan> [jumlah]\n` +
        `┃ ${prefix}pet play\n` +
        `┃ ${prefix}pet train\n` +
        `┃ ${prefix}pet rename <nama>\n` +
        `┃ ${prefix}pet evolve\n` +
        `┃ ${prefix}pet storage\n` +
        `┃ ${prefix}pet switch <no>\n` +
        `┃ ${prefix}pet sell <no> ya\n` +
        `┃ ${prefix}pet dex [rarity]\n` +
        `┃ ${prefix}pet info <id>\n` +
        `╰┈┈┈┈┈┈┈┈⬡`
}

function statusText(pet, prefix) {
    const d = getPet(pet.type)
    const r = RARITIES[d.rarity]
    const s = H.petStats(pet)
    const bb = H.battleBonus({ rpg: { pet } })
    const need = H.expNeeded(pet.level)
    const maxed = pet.level >= H.BALANCE.levelCap

    let txt = `🐾 *ᴘᴇᴛ sᴛᴀᴛᴜs*\n\n`
    txt += `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n`
    txt += `┃ 🏷️ Nama: *${pet.name}*\n`
    txt += `┃ ${d.icon} Jenis: *${d.name}*\n`
    txt += `┃ ${r.icon} Rarity: *${r.label}*\n`
    txt += `┃ ${ELEMENTS[d.element] || d.element}\n`
    txt += `┃ 📊 Level: *${pet.level}${maxed ? ' (MAX)' : ''}*\n`
    if (!maxed) txt += `┃ ✨ EXP: *${pet.exp}/${need}* ${H.bar(pet.exp, need)}\n`
    txt += `┃ 🍖 Hunger: *${pet.hunger}/100* ${H.bar(pet.hunger, 100)}\n`
    txt += `┃ 💞 Bond: *${pet.bond || 0}/${H.BALANCE.bondMax}*\n`
    txt += `┃ 🙂 Mood: ${H.hungerMood(pet)}\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`

    txt += `╭┈┈⬡「 ⚔️ *sᴛᴀᴛ ᴛᴇᴍᴘᴜʀ* 」\n`
    txt += `┃ ⚔️ Attack: *${s.attack}* (+${bb.attack} di battle)\n`
    txt += `┃ 🛡️ Defense: *${s.defense}* (+${bb.defense} DEF, +${bb.hp} HP)\n`
    txt += `┃ 🍀 Luck: *${s.luck}* (+${(bb.luck / 2).toFixed(0)}% drop)\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`

    txt += `╭┈┈⬡「 🏡 *ʙᴏɴᴜs ᴘᴀsɪꜰ* 」\n`
    for (const line of passiveText(d)) txt += `┃ ${line}\n`
    txt += `┃ _(naik dengan level & bond, turun kalau lapar)_\n`
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`

    if (pet.hunger < 30) txt += `⚠️ _Pet lapar! Bonusnya melemah. Beri makan: ${prefix}pet feed_\n\n`
    txt += `> ${prefix}pet untuk daftar command`
    return txt
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    if (!user) return m.reply(`❌ Data kamu belum terdaftar di database.`)

    if (!user.rpg) user.rpg = {}
    if (!user.inventory) user.inventory = {}
    if (!user.rpg.petStorage) user.rpg.petStorage = []

    const args = m.args || []
    const action = (args[0] || '').toLowerCase()
    const prefix = m.prefix || '.'

    // Perintah yang tidak butuh pet aktif
    if (action === 'dex' || action === 'pokedex') {
        H.markDex(user, user.rpg.pet?.type || 'cat')
        const dex = user.rpg.petDex || {}
        const rarityArg = (args[1] || '').toLowerCase()
        if (!rarityArg || !RARITIES[rarityArg]) {
            const all = Object.values(PETS)
            let txt = `📖 *ᴘᴇᴛ ᴅᴇx*\n\n`
            txt += `> Terkoleksi: *${Object.keys(dex).filter(k => PETS[k]).length}/${all.length}*\n\n`
            txt += `╭┈┈⬡「 📚 *ᴘᴇʀ ʀᴀʀɪᴛʏ* 」\n`
            for (const r of Object.values(RARITIES)) {
                const list = listByRarity(r.key)
                const have = list.filter(p => dex[p.id]).length
                txt += `┃ ${r.icon} ${r.label}: *${have}/${list.length}*\n`
            }
            txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
            txt += `> Detail: \`${prefix}pet dex <common/uncommon/rare/epic/legendary/mythic/divine>\``
            return m.reply(txt)
        }
        const r = RARITIES[rarityArg]
        let txt = `📖 *ᴅᴇx ${r.label.toUpperCase()}* ${r.icon}\n\n`
        for (const p of listByRarity(rarityArg)) {
            txt += `${dex[p.id] ? '✅' : '▫️'} ${p.icon} ${p.name} \`${p.id}\`\n`
        }
        return m.reply(txt)
    }

    if (action === 'info') {
        const id = (args[1] || '').toLowerCase()
        const d = getPet(id)
        if (!d) return m.reply(`❌ Pet tidak ditemukan! Lihat daftar id di \`${prefix}pet dex\``)
        const r = RARITIES[d.rarity]
        let txt = `${d.icon} *${d.name.toUpperCase()}*\n\n`
        txt += `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n`
        txt += `┃ ${r.icon} Rarity: *${r.label}*\n`
        txt += `┃ ${ELEMENTS[d.element] || d.element}\n`
        txt += `┃ ⚔️ ATK ${d.base.attack} | 🛡️ DEF ${d.base.defense} | 🍀 LCK ${d.base.luck}\n`
        for (const line of passiveText(d)) txt += `┃ ${line}\n`
        if (d.from) txt += `┃ ⬅️ Evolusi dari: ${getPet(d.from).icon} ${getPet(d.from).name}\n`
        if (d.evolve) {
            const req = [`Lv.${d.evoLv}`]
            if (d.evoBond) req.push(`Bond ${d.evoBond}`)
            if (d.evoCost) req.push(`💰 ${d.evoCost.toLocaleString()}`)
            txt += `┃ ➡️ Evolusi ke: ${getPet(d.evolve).icon} ${getPet(d.evolve).name} (${req.join(', ')})\n`
        }
        const how = d.how ? d.how : d.shop ? `${prefix}petshop buy ${d.id} (${d.price.toLocaleString()})`
            : d.egg ? `Telur (${prefix}petshop egg) atau breeding`
            : `Evolusi / breeding hybrid`
        txt += `┃ 🛒 Cara dapat: ${how}\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡`
        return m.reply(txt)
    }

    if (action === 'storage' || action === 'simpanan') {
        const st = user.rpg.petStorage
        let txt = `📦 *ᴘᴇᴛ sᴛᴏʀᴀɢᴇ* (${st.length}/${H.BALANCE.storageMax})\n\n`
        const active = H.getActivePet(user)
        if (active) {
            const d = getPet(active.type)
            txt += `⭐ Aktif: ${d.icon} *${active.name}* Lv.${active.level} ${RARITIES[d.rarity].icon}\n\n`
        }
        if (st.length === 0) {
            txt += `> Storage kosong. Pet dari breeding / telur masuk ke sini.`
        } else {
            st.forEach((p, i) => {
                const d = getPet(p.type)
                if (!d) return
                txt += `*${i + 1}.* ${d.icon} ${p.name} Lv.${p.level} ${RARITIES[d.rarity].icon}\n`
            })
            txt += `\n> Pakai: \`${prefix}pet switch <no>\``
        }
        return m.reply(txt)
    }

    if (action === 'switch' || action === 'ganti') {
        const idx = parseInt(args[1]) - 1
        const st = user.rpg.petStorage
        if (isNaN(idx) || idx < 0 || idx >= st.length) {
            return m.reply(`❌ Nomor tidak valid! Lihat \`${prefix}pet storage\``)
        }
        const incoming = st[idx]
        const outgoing = user.rpg.pet
        if (outgoing) H.syncHunger(outgoing)
        incoming.hungerAt = Date.now()
        user.rpg.pet = incoming
        if (outgoing) st[idx] = outgoing
        else st.splice(idx, 1)
        H.saveDb(db)
        const d = getPet(incoming.type)
        return m.reply(`🔄 *ᴘᴇᴛ ᴅɪɢᴀɴᴛɪ*\n\n> Pet aktif sekarang: ${d.icon} *${incoming.name}* Lv.${incoming.level}`)
    }

    if (action === 'sell' || action === 'jual') {
        const idx = parseInt(args[1]) - 1
        const st = user.rpg.petStorage
        if (isNaN(idx) || idx < 0 || idx >= st.length) {
            return m.reply(`❌ Pilih nomor pet dari storage!\n\n> Contoh: \`${prefix}pet sell 1 ya\`\n> Pet aktif tidak bisa dijual, pindahkan dulu pakai switch.`)
        }
        const p = st[idx]
        const value = H.sellValue(p)
        const d = getPet(p.type)
        if ((args[2] || '').toLowerCase() !== 'ya') {
            return m.reply(
                `💰 *ᴊᴜᴀʟ ᴘᴇᴛ?*\n\n> ${d.icon} ${p.name} Lv.${p.level}\n> Harga jual: *${value.toLocaleString()}*\n\n` +
                `Konfirmasi: \`${prefix}pet sell ${idx + 1} ya\``
            )
        }
        st.splice(idx, 1)
        user.koin = (user.koin || 0) + value
        H.saveDb(db)
        return m.reply(`✅ ${d.icon} *${p.name}* terjual!\n\n> 💰 +${value.toLocaleString()} koin`)
    }

    // Perintah yang butuh pet aktif
    const pet = H.getActivePet(user)
    if (!pet) {
        return m.reply(
            `🐾 *ᴘᴇᴛ sʏsᴛᴇᴍ*\n\n` +
            `> Kamu belum punya pet aktif!\n\n` +
            `💡 *Cara dapat pet:*\n` +
            `> • \`${prefix}petshop\` - Beli pet / telur\n` +
            `> • \`${prefix}breeding\` - Breeding pets\n` +
            (user.rpg.petStorage.length ? `> • \`${prefix}pet storage\` - Kamu punya pet di storage!\n` : '')
        )
    }
    const d = getPet(pet.type)

    if (!action || action === 'status' || action === 'stat' || !['feed', 'play', 'train', 'rename', 'evolve'].includes(action)) {
        if (action && action !== 'status' && action !== 'stat') return m.reply(helpText(prefix))
        return m.reply(statusText(pet, prefix))
    }

    if (action === 'feed') {
        const foodKey = (args[1] || '').toLowerCase()
        if (!foodKey) {
            let txt = `🍖 *ᴘᴇᴛ ꜰᴏᴏᴅ*\n\n`
            txt += `> Hunger sekarang: *${pet.hunger}/100*\n\n`
            txt += `╭┈┈⬡「 🍽️ *ᴍᴀᴋᴀɴᴀɴ* 」\n`
            for (const [key, f] of Object.entries(FOODS)) {
                const have = user.inventory[key] || 0
                txt += `┃ ${f.icon} ${f.name} (${have}x) → \`${key}\`\n`
                txt += `┃    🍖 +${f.hunger} | ✨ +${f.exp} EXP${f.price ? ` | 🛒 ${f.price}` : ''}\n`
            }
            txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
            txt += `> Beli: \`${prefix}petshop food\`\n> Pakai: \`${prefix}pet feed <makanan> [jumlah]\``
            return m.reply(txt)
        }

        const food = FOODS[foodKey]
        if (!food) return m.reply(`❌ Makanan tidak ditemukan! Lihat \`${prefix}pet feed\``)
        const have = user.inventory[foodKey] || 0
        if (have < 1) return m.reply(`❌ Kamu tidak punya ${food.icon} ${food.name}!`)
        if (pet.hunger >= 100) return m.reply(`❌ ${pet.name} sudah kenyang!`)

        let qty = Math.max(1, Math.min(parseInt(args[2]) || 1, 50))
        let used = 0, gainedHunger = 0, gainedExp = 0, levels = 0
        while (used < qty && used < have && pet.hunger < 100) {
            const before = pet.hunger
            pet.hunger = Math.min(100, pet.hunger + food.hunger)
            gainedHunger += pet.hunger - before
            gainedExp += food.exp
            levels += H.addPetExp(pet, food.exp)
            used++
        }
        user.inventory[foodKey] = have - used
        if (user.inventory[foodKey] <= 0) delete user.inventory[foodKey]
        pet.hungerAt = Date.now()
        H.saveDb(db)

        let txt = `🍖 *ᴍᴇᴍʙᴇʀɪ ᴍᴀᴋᴀɴ*\n\n> ${pet.name} memakan ${food.icon} ${food.name} x${used}!\n\n`
        txt += `╭┈┈⬡「 📊 *ᴜᴘᴅᴀᴛᴇ* 」\n`
        txt += `┃ 🍖 Hunger: *+${gainedHunger}* (${pet.hunger}/100)\n`
        txt += `┃ ✨ EXP: *+${gainedExp}*\n`
        if (levels > 0) txt += `┃ 🎉 *LEVEL UP!* → Level ${pet.level}\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡`
        return m.reply(txt)
    }

    if (action === 'play') {
        const wait = (pet.lastPlay || 0) + PLAY_CD - Date.now()
        if (wait > 0) return m.reply(`⏳ ${pet.name} masih capek main. Tunggu *${fmtTime(wait)}* lagi.`)
        if (pet.hunger < 5) return m.reply(`❌ ${pet.name} terlalu lemas untuk bermain. Beri makan dulu!`)

        pet.lastPlay = Date.now()
        pet.hunger = Math.max(0, pet.hunger - 3)
        const bondGain = 3 + Math.floor(Math.random() * 3)
        const before = pet.bond || 0
        pet.bond = Math.min(H.BALANCE.bondMax, before + bondGain)
        const levels = H.addPetExp(pet, 5)
        H.saveDb(db)

        const lines = [
            `${pet.name} berguling-guling senang! 🥰`,
            `${pet.name} mengejar bola dengan semangat! ⚽`,
            `${pet.name} menyundul tanganmu minta dielus~ 💕`,
            `${pet.name} berlarian keliling kamu! 🎈`
        ]
        let txt = `🎾 *ʙᴇʀᴍᴀɪɴ*\n\n> ${lines[Math.floor(Math.random() * lines.length)]}\n\n`
        txt += `╭┈┈⬡「 💞 *ʙᴏɴᴅ* 」\n`
        txt += `┃ 💞 Bond: *+${pet.bond - before}* (${pet.bond}/${H.BALANCE.bondMax})\n`
        txt += `┃ ✨ EXP: *+5*\n`
        if (levels > 0) txt += `┃ 🎉 *LEVEL UP!* → Level ${pet.level}\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡`
        return m.reply(txt)
    }

    if (action === 'train') {
        const wait = (pet.lastTrain || 0) + TRAIN_CD - Date.now()
        if (wait > 0) return m.reply(`⏳ ${pet.name} sedang istirahat. Tunggu *${fmtTime(wait)}* lagi.`)
        if (pet.level >= H.BALANCE.levelCap) return m.reply(`❌ ${pet.name} sudah level maksimal!`)
        if (pet.hunger < 20) return m.reply(`❌ Pet terlalu lapar untuk latihan! Beri makan dulu.`)

        pet.lastTrain = Date.now()
        pet.hunger = Math.max(0, pet.hunger - 15)
        const expGain = 20 + Math.floor(Math.random() * 20) + Math.floor(pet.level / 2)
        const levels = H.addPetExp(pet, expGain)
        H.saveDb(db)

        let txt = `🏋️ *ᴛʀᴀɪɴɪɴɢ ᴘᴇᴛ*\n\n> ${pet.name} berlatih keras!\n\n`
        txt += `╭┈┈⬡「 📊 *ʀᴇsᴜʟᴛ* 」\n`
        txt += `┃ ✨ EXP: *+${expGain}*\n`
        txt += `┃ 🍖 Hunger: *-15* (${pet.hunger}/100)\n`
        if (levels > 0) txt += `┃ 🎉 *LEVEL UP!* → Level ${pet.level}\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡`
        return m.reply(txt)
    }

    if (action === 'rename') {
        const newName = args.slice(1).join(' ').trim()
        if (!newName || newName.length < 2 || newName.length > 15) {
            return m.reply(`❌ Nama harus 2-15 karakter!`)
        }
        pet.name = newName
        H.saveDb(db)
        return m.reply(`✅ Pet renamed to *${newName}*!`)
    }

    if (action === 'evolve') {
        if (!d.evolve) return m.reply(`❌ ${d.name} tidak bisa evolve lagi!`)
        if (pet.level < d.evoLv) {
            return m.reply(`❌ Pet harus level *${d.evoLv}+* untuk evolve! (Sekarang: ${pet.level})`)
        }
        if ((pet.bond || 0) < (d.evoBond || 0)) {
            return m.reply(`❌ Bond harus *${d.evoBond}+* untuk evolve! (Sekarang: ${pet.bond || 0})\n\n> Naikkan lewat \`${prefix}pet play\``)
        }
        if ((user.koin || 0) < (d.evoCost || 0)) {
            return m.reply(`❌ Biaya evolusi *${d.evoCost.toLocaleString()}* koin! (Kamu punya: ${(user.koin || 0).toLocaleString()})`)
        }
        const next = getPet(d.evolve)
        if (d.evoCost) user.koin -= d.evoCost
        const oldS = H.petStats(pet)
        const hadDefaultName = pet.name === d.name
        pet.type = d.evolve
        if (hadDefaultName) pet.name = next.name
        H.markDex(user, d.evolve)
        H.saveDb(db)
        const newS = H.petStats(pet)

        let txt = `🎉 *ᴇᴠᴏʟᴜsɪ!*\n\n> ${pet.name} berevolusi menjadi ${next.icon} *${next.name}*!\n\n`
        txt += `╭┈┈⬡「 💪 *ɴᴇᴡ sᴛᴀᴛs* 」\n`
        txt += `┃ ⚔️ Attack: *${oldS.attack} → ${newS.attack}*\n`
        txt += `┃ 🛡️ Defense: *${oldS.defense} → ${newS.defense}*\n`
        txt += `┃ 🍀 Luck: *${oldS.luck} → ${newS.luck}*\n`
        txt += `┃ 📊 Level tetap: *${pet.level}*\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        for (const line of passiveText(next)) txt += `> ${line}\n`
        return m.reply(txt)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}