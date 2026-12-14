const { getDatabase } = require('../../src/lib/database')
const { RARITIES, getPet } = require('../../src/lib/petData')
const H = require('../../src/lib/petHelper')

// cooldown & energi diatur di plugin ini sendiri supaya tidak terpotong kalau permintaan ditolak
const pluginConfig = {
    name: 'breeding',
    alias: ['breed', 'kawin', 'petbreed'],
    category: 'rpg',
    description: 'Breeding pet dengan player lain (butuh persetujuan partner)',
    usage: '.breeding @user | .breeding terima | .breeding tolak',
    example: '.breeding @user',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true
}

const COST = 3000
const MIN_LEVEL = 5
const COOLDOWN_MS = 60 * 60 * 1000
const REQUEST_TTL = 90 * 1000

// permintaan yang menunggu: key = nomor partner (tanpa @...), value = { from, to, chat, expires }
const pending = new Map()

const num = jid => String(jid || '').replace(/@.+/g, '')

function cleanPending() {
    const now = Date.now()
    for (const [k, v] of pending) if (v.expires < now) pending.delete(k)
}

function checkReady(user, who) {
    const pet = H.getActivePet(user)
    if (!pet) return `${who} belum punya pet aktif!`
    if (pet.level < MIN_LEVEL) return `Pet ${who} harus level ${MIN_LEVEL}+! (Sekarang: ${pet.level})`
    if ((user.koin || 0) < COST) return `Balance ${who} kurang! Butuh ${COST.toLocaleString()}`
    if (!H.canReceivePet(user)) return `Storage pet ${who} penuh!`
    const wait = (user.rpg.lastBreed || 0) + COOLDOWN_MS - Date.now()
    if (wait > 0) return `${who} masih cooldown breeding ${Math.ceil(wait / 60000)} menit lagi`
    return null
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    if (!user) return m.reply(`❌ Data kamu belum terdaftar di database.`)
    if (!user.rpg) user.rpg = {}

    const prefix = m.prefix || '.'
    const sub = ((m.args || [])[0] || '').toLowerCase()
    cleanPending()

    // ── Partner menerima ──
    if (['terima', 'accept', 'ya', 'setuju'].includes(sub)) {
        const req = pending.get(num(m.sender))
        if (!req) return m.reply(`❌ Tidak ada permintaan breeding untukmu (atau sudah kedaluwarsa).`)
        pending.delete(num(m.sender))

        // ambil ulang data terbaru kedua pemain, lalu validasi ulang
        const a = db.getUser(req.from)
        const b = user
        if (!a) return m.reply(`❌ Data pengaju tidak ditemukan.`)
        if (!a.rpg) a.rpg = {}
        const errA = checkReady(a, 'Pengaju')
        if (errA) return m.reply(`❌ ${errA}`)
        const errB = checkReady(b, 'Kamu')
        if (errB) return m.reply(`❌ ${errB}`)

        const petA = H.getActivePet(a)
        const petB = H.getActivePet(b)
        const dA = getPet(petA.type)
        const dB = getPet(petB.type)

        // semua perubahan data dilakukan sekaligus tanpa await di tengah
        a.koin -= COST
        b.koin -= COST
        const now = Date.now()
        a.rpg.lastBreed = now
        b.rpg.lastBreed = now
        const babyA = H.givePet(a, H.rollBaby(petA, petB))
        const babyB = H.givePet(b, H.rollBaby(petA, petB))
        H.saveDb(db)

        const line = (who, res) => {
            const d = getPet(res.pet.type)
            const r = RARITIES[d.rarity]
            const hot = ['epic', 'legendary', 'mythic', 'divine'].includes(d.rarity)
            return `┃ ${who}: ${d.icon} *${d.name}* ${r.icon} ${r.label}${hot ? ' 🎉' : ''}\n`
        }

        await m.react('🐾')
        let txt = `✅ *ʙʀᴇᴇᴅɪɴɢ ʙᴇʀʜᴀsɪʟ!*\n\n`
        txt += `> ${dA.icon} ${petA.name} + ${dB.icon} ${petB.name}\n\n`
        txt += `╭┈┈⬡「 🍼 *ʙᴀʙʏ ᴘᴇᴛ* 」\n`
        txt += line(`@${num(req.from)}`, babyA)
        txt += line(`@${num(m.sender)}`, babyB)
        txt += `┃ 💰 Biaya: *-${COST.toLocaleString()}* masing-masing\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
        txt += `> Bayi masuk storage (atau jadi pet aktif kalau belum punya). Cek \`${prefix}pet storage\``
        return m.reply(txt, { mentions: [req.from, m.sender] })
    }

    // ── Tolak / batal ──
    if (['tolak', 'reject', 'tidak', 'batal', 'cancel'].includes(sub)) {
        const mine = pending.get(num(m.sender))
        if (mine) {
            pending.delete(num(m.sender))
            return m.reply(`❎ Permintaan breeding ditolak.`)
        }
        for (const [k, v] of pending) {
            if (num(v.from) === num(m.sender)) {
                pending.delete(k)
                return m.reply(`❎ Permintaan breeding dibatalkan.`)
            }
        }
        return m.reply(`❌ Tidak ada permintaan breeding yang aktif.`)
    }

    // ── Kirim permintaan ──
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender
    if (!mentioned) {
        return m.reply(
            `🐾 *ʙʀᴇᴇᴅɪɴɢ sʏsᴛᴇᴍ*\n\n` +
            `> Kawinkan pet-mu dengan pet player lain!\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ${prefix}breeding @user\n` +
            `┃ Partner membalas: ${prefix}breeding terima\n` +
            `┃ Menolak: ${prefix}breeding tolak\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `⚠️ *Syarat (keduanya):*\n` +
            `> • Punya pet aktif level ${MIN_LEVEL}+\n` +
            `> • Biaya ${COST.toLocaleString()} koin masing-masing\n` +
            `> • Masing-masing mendapat 1 bayi pet\n` +
            `> • Cooldown ${COOLDOWN_MS / 60000} menit`
        )
    }

    if (num(mentioned) === num(m.sender)) return m.reply(`❌ Tidak bisa breeding dengan diri sendiri!`)

    const partner = db.getUser(mentioned)
    if (!partner) return m.reply(`❌ Partner belum terdaftar di database!`)
    if (!partner.rpg) partner.rpg = {}

    const errMe = checkReady(user, 'Kamu')
    if (errMe) return m.reply(`❌ ${errMe}`)
    const errPartner = checkReady(partner, 'Partner')
    if (errPartner) return m.reply(`❌ ${errPartner}`)

    pending.set(num(mentioned), { from: m.sender, to: mentioned, chat: m.chat, expires: Date.now() + REQUEST_TTL })

    const mine = H.getActivePet(user)
    const theirs = H.getActivePet(partner)
    return m.reply(
        `💞 *ᴘᴇʀᴍɪɴᴛᴀᴀɴ ʙʀᴇᴇᴅɪɴɢ*\n\n` +
        `> @${num(m.sender)} mengajak @${num(mentioned)} breeding!\n` +
        `> ${getPet(mine.type).icon} ${mine.name} (Lv.${mine.level}) + ${getPet(theirs.type).icon} ${theirs.name} (Lv.${theirs.level})\n\n` +
        `💰 Biaya ${COST.toLocaleString()} koin masing-masing.\n` +
        `@${num(mentioned)} ketik:\n` +
        `✅ \`${prefix}breeding terima\`\n` +
        `❎ \`${prefix}breeding tolak\`\n\n` +
        `_Berlaku ${REQUEST_TTL / 1000} detik._`,
        { mentions: [m.sender, mentioned] }
    )
}

module.exports = {
    config: pluginConfig,
    handler
}