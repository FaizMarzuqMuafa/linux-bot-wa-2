const { getDatabase } = require('../../src/lib/database')
const { RARITIES, ELEMENTS, getPet } = require('../../src/lib/petData')
const H = require('../../src/lib/petHelper')

// cooldown diatur di plugin ini supaya tidak hangus kalau tantangan ditolak
const pluginConfig = {
    name: 'petbattle',
    alias: ['pbattle', 'petduel', 'adupet', 'petvs'],
    category: 'rpg',
    description: 'Duel pet lawan pet player lain (taruhan koin opsional)',
    usage: '.petbattle @user [taruhan] | .petbattle terima | .petbattle tolak | .petbattle top',
    example: '.petbattle @user 5000',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true
}

const MIN_HUNGER = 20
const HUNGER_COST = 10
const COOLDOWN_MS = 5 * 60 * 1000
const REQUEST_TTL = 90 * 1000
const MAX_STAKE = 100000
const DAILY_REWARDED = 10   // batas duel yang memberi EXP pet per hari (anti farming)
const MAX_ROUNDS = 20

// elemen penyerang -> elemen yang kalah darinya (x1.3). Sebaliknya x0.8.
const ADV = {
    api: ['es', 'alam'], air: ['api', 'tanah'], tanah: ['petir', 'api'], angin: ['tanah', 'alam'],
    petir: ['air', 'angin'], es: ['alam', 'angin'], alam: ['tanah', 'air'], cahaya: ['gelap'], gelap: ['cahaya']
}
function elementMult(att, def) {
    if ((ADV[att] || []).includes(def)) return 1.3
    if ((ADV[def] || []).includes(att)) return 0.8
    return 1
}

const pending = new Map() // key: nomor lawan -> { from, stake, expires }
const num = jid => String(jid || '').replace(/@.+/g, '')
function cleanPending() {
    const t = Date.now()
    for (const [k, v] of pending) if (v.expires < t) pending.delete(k)
}

function fighter(pet) {
    const d = getPet(pet.type)
    const s = H.petStats(pet)
    const hf = H.hungerFactor(pet)
    return {
        pet, d, name: `${d.icon} ${pet.name}`,
        atk: s.attack * hf, def: s.defense * hf, luck: s.luck,
        maxHp: Math.round(60 + s.defense * 4 + pet.level * 6), hp: 0
    }
}

// Simulasi murni (bisa dites): return { winner: 'a'|'b'|'draw', log, rounds, a, b }
function simulate(petA, petB, rnd = Math.random) {
    const A = fighter(petA), B = fighter(petB)
    A.hp = A.maxHp; B.hp = B.maxHp
    const log = []
    const mA = elementMult(A.d.element, B.d.element)
    const mB = elementMult(B.d.element, A.d.element)
    if (mA !== 1) log.push(mA > 1 ? `🔥 Elemen ${A.name} unggul!` : `💦 Elemen ${A.name} kurang menguntungkan.`)
    else if (mB !== 1) log.push(mB > 1 ? `🔥 Elemen ${B.name} unggul!` : `💦 Elemen ${B.name} kurang menguntungkan.`)

    const hit = (att, def, mult) => {
        const dodge = Math.min(0.2, def.luck * 0.003)
        if (rnd() < dodge) return `💨 ${def.name} menghindar dari ${att.name}!`
        const crit = rnd() < Math.min(0.3, att.luck * 0.005)
        let dmg = att.atk * 1.5 * (0.85 + rnd() * 0.3) * mult - def.def * 0.4
        dmg = Math.max(1, Math.round(dmg * (crit ? 1.8 : 1)))
        def.hp -= dmg
        return `${crit ? '💥 *CRIT!* ' : '⚔️ '}${att.name} → ${def.name}: -${dmg} (${Math.max(0, def.hp)}/${def.maxHp})`
    }

    let rounds = 0
    while (A.hp > 0 && B.hp > 0 && rounds < MAX_ROUNDS) {
        rounds++
        const aFirst = A.luck === B.luck ? rnd() < 0.5 : A.luck > B.luck
        const order = aFirst ? [[A, B, mA], [B, A, mB]] : [[B, A, mB], [A, B, mA]]
        for (const [att, def, mult] of order) {
            if (att.hp <= 0 || def.hp <= 0) continue
            log.push(hit(att, def, mult))
        }
    }
    let winner = 'draw'
    if (A.hp <= 0 && B.hp > 0) winner = 'b'
    else if (B.hp <= 0 && A.hp > 0) winner = 'a'
    else if (A.hp > 0 && B.hp > 0) {
        const pa = A.hp / A.maxHp, pb = B.hp / B.maxHp
        winner = Math.abs(pa - pb) < 0.02 ? 'draw' : (pa > pb ? 'a' : 'b')
    }
    return { winner, log, rounds, a: A, b: B }
}

function checkReady(user, who, stake) {
    const pet = H.getActivePet(user)
    if (!pet) return `${who} belum punya pet aktif!`
    if (pet.hunger < MIN_HUNGER) return `Pet ${who} terlalu lapar (minimal hunger ${MIN_HUNGER})`
    if ((user.koin || 0) < stake) return `Balance ${who} kurang untuk taruhan ${stake.toLocaleString()}`
    const wait = ((user.rpg && user.rpg.lastPetBattle) || 0) + COOLDOWN_MS - Date.now()
    if (wait > 0) return `${who} masih istirahat ${Math.ceil(wait / 1000)} detik`
    return null
}

// beri EXP/bond ke pet kalau jatah harian masih ada. Return jumlah EXP yang didapat (0 kalau habis).
function rewardExp(user, pet, exp, bond) {
    const rpg = user.rpg
    const day = new Date().toISOString().slice(0, 10)
    if (!rpg.petBattleDay || rpg.petBattleDay.d !== day) rpg.petBattleDay = { d: day, n: 0 }
    if (rpg.petBattleDay.n >= DAILY_REWARDED) return -1
    rpg.petBattleDay.n++
    H.addPetExp(pet, exp)
    pet.bond = Math.min(H.BALANCE.bondMax, (pet.bond || 0) + bond)
    return exp
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    if (!user) return m.reply(`❌ Data kamu belum terdaftar di database.`)
    if (!user.rpg) user.rpg = {}

    const prefix = m.prefix || '.'
    const args = m.args || []
    const sub = (args[0] || '').toLowerCase()
    cleanPending()

    // ── Leaderboard ──
    if (sub === 'top' || sub === 'rank') {
        const all = typeof db.getAllUsers === 'function' ? db.getAllUsers() : (db.users || {})
        const rows = Object.values(all)
            .filter(u => u && u.rpg && (u.rpg.petWins || 0) > 0)
            .sort((a, b) => (b.rpg.petWins || 0) - (a.rpg.petWins || 0))
            .slice(0, 10)
        if (!rows.length) return m.reply(`🏆 Belum ada yang pernah menang pet battle.`)
        let txt = `🏆 *ᴛᴏᴘ ᴘᴇᴛ ʙᴀᴛᴛʟᴇ*\n\n`
        rows.forEach((u, i) => {
            txt += `*${i + 1}.* ${u.name || u.jid || '???'} — ${u.rpg.petWins}W / ${u.rpg.petLosses || 0}L\n`
        })
        return m.reply(txt)
    }

    // ── Terima tantangan ──
    if (['terima', 'accept', 'ya', 'gas'].includes(sub)) {
        const req = pending.get(num(m.sender))
        if (!req) return m.reply(`❌ Tidak ada tantangan untukmu (atau sudah kedaluwarsa).`)
        pending.delete(num(m.sender))

        const a = db.getUser(req.from)   // penantang
        const b = user                   // yang menerima
        if (!a) return m.reply(`❌ Data penantang tidak ditemukan.`)
        if (!a.rpg) a.rpg = {}
        const errA = checkReady(a, 'Penantang', req.stake)
        if (errA) return m.reply(`❌ ${errA}`)
        const errB = checkReady(b, 'Kamu', req.stake)
        if (errB) return m.reply(`❌ ${errB}`)

        const petA = H.getActivePet(a)
        const petB = H.getActivePet(b)
        const res = simulate(petA, petB)

        // semua perubahan data sekaligus, tanpa await di tengah
        const now = Date.now()
        a.rpg.lastPetBattle = now
        b.rpg.lastPetBattle = now
        petA.hunger = Math.max(0, petA.hunger - HUNGER_COST)
        petB.hunger = Math.max(0, petB.hunger - HUNGER_COST)
        const winU = res.winner === 'a' ? a : res.winner === 'b' ? b : null
        const loseU = res.winner === 'a' ? b : res.winner === 'b' ? a : null
        let expLine = ''
        if (winU) {
            const winPet = winU === a ? petA : petB
            const losePet = winU === a ? petB : petA
            winU.rpg.petWins = (winU.rpg.petWins || 0) + 1
            loseU.rpg.petLosses = (loseU.rpg.petLosses || 0) + 1
            if (req.stake > 0) {
                loseU.koin -= req.stake
                winU.koin += req.stake
            }
            const e1 = rewardExp(winU, winPet, 40 + losePet.level * 3, 3)
            const e2 = rewardExp(loseU, losePet, 10, 1)
            expLine = e1 < 0 ? `┃ ℹ️ Jatah EXP harian pemenang habis\n` : `┃ ✨ EXP pemenang: *+${e1}*\n`
            if (e2 < 0) expLine += `┃ ℹ️ Jatah EXP harian yang kalah habis\n`
        } else {
            rewardExp(a, petA, 15, 1)
            rewardExp(b, petB, 15, 1)
            expLine = `┃ ✨ EXP seri: *+15* masing-masing\n`
        }
        H.saveDb(db)

        const nameA = `@${num(req.from)}`, nameB = `@${num(m.sender)}`
        await m.react('⚔️')
        let txt = `⚔️ *ᴘᴇᴛ ʙᴀᴛᴛʟᴇ*\n\n`
        txt += `> ${res.a.name} (${nameA}) 🆚 ${res.b.name} (${nameB})\n\n`
        txt += `📜 *Log (${res.rounds} ronde):*\n`
        const shown = res.log.length > 10 ? [res.log[0], '…', ...res.log.slice(-8)] : res.log
        txt += shown.map(l => `> ${l}`).join('\n') + `\n\n`
        txt += `╭┈┈⬡「 🏁 *ʜᴀsɪʟ* 」\n`
        if (res.winner === 'draw') txt += `┃ 🤝 *SERI!*\n`
        else txt += `┃ 🏆 Pemenang: *${res.winner === 'a' ? res.a.name : res.b.name}* (${res.winner === 'a' ? nameA : nameB})\n`
        if (winU && req.stake > 0) txt += `┃ 💰 Taruhan: *${req.stake.toLocaleString()}* pindah ke pemenang\n`
        txt += expLine
        txt += `┃ 🍖 Hunger: *-${HUNGER_COST}* masing-masing\n`
        txt += `╰┈┈┈┈┈┈┈┈⬡`
        return m.reply(txt, { mentions: [req.from, m.sender] })
    }

    // ── Tolak / batal ──
    if (['tolak', 'reject', 'tidak', 'batal', 'cancel'].includes(sub)) {
        if (pending.has(num(m.sender))) {
            pending.delete(num(m.sender))
            return m.reply(`❎ Tantangan pet battle ditolak.`)
        }
        for (const [k, v] of pending) {
            if (num(v.from) === num(m.sender)) {
                pending.delete(k)
                return m.reply(`❎ Tantangan dibatalkan.`)
            }
        }
        return m.reply(`❌ Tidak ada tantangan aktif.`)
    }

    // ── Kirim tantangan ──
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender
    if (!mentioned) {
        return m.reply(
            `⚔️ *ᴘᴇᴛ ʙᴀᴛᴛʟᴇ*\n\n` +
            `> Adu pet-mu dengan pet player lain!\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ${prefix}petbattle @user [taruhan]\n` +
            `┃ Lawan membalas: ${prefix}petbattle terima\n` +
            `┃ Menolak: ${prefix}petbattle tolak\n` +
            `┃ Peringkat: ${prefix}petbattle top\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `⚠️ *Aturan:*\n` +
            `> • Keduanya punya pet aktif, hunger ≥ ${MIN_HUNGER}\n` +
            `> • Taruhan koin opsional (maks ${MAX_STAKE.toLocaleString()})\n` +
            `> • Elemen unggul = damage x1.3, luck = crit & menghindar\n` +
            `> • Hunger -${HUNGER_COST}, cooldown ${COOLDOWN_MS / 60000} menit\n` +
            `> • EXP pet maksimal ${DAILY_REWARDED} duel/hari`
        )
    }
    if (num(mentioned) === num(m.sender)) return m.reply(`❌ Tidak bisa melawan diri sendiri!`)

    const stakeArg = args.find(x => /^\d+$/.test(x))
    const stake = stakeArg ? parseInt(stakeArg) : 0
    if (stake > MAX_STAKE) return m.reply(`❌ Taruhan maksimal ${MAX_STAKE.toLocaleString()}!`)

    const opp = db.getUser(mentioned)
    if (!opp) return m.reply(`❌ Lawan belum terdaftar di database!`)
    if (!opp.rpg) opp.rpg = {}

    const errMe = checkReady(user, 'Kamu', stake)
    if (errMe) return m.reply(`❌ ${errMe}`)
    const errOpp = checkReady(opp, 'Lawan', stake)
    if (errOpp) return m.reply(`❌ ${errOpp}`)

    pending.set(num(mentioned), { from: m.sender, stake, expires: Date.now() + REQUEST_TTL })

    const mine = H.getActivePet(user), theirs = H.getActivePet(opp)
    const dm = getPet(mine.type), dt = getPet(theirs.type)
    return m.reply(
        `⚔️ *ᴛᴀɴᴛᴀɴɢᴀɴ ᴘᴇᴛ ʙᴀᴛᴛʟᴇ*\n\n` +
        `> @${num(m.sender)} menantang @${num(mentioned)}!\n\n` +
        `╭┈┈⬡「 🆚 」\n` +
        `┃ ${dm.icon} ${mine.name} Lv.${mine.level} (${ELEMENTS[dm.element] || dm.element})\n` +
        `┃ ${dt.icon} ${theirs.name} Lv.${theirs.level} (${ELEMENTS[dt.element] || dt.element})\n` +
        `┃ 💰 Taruhan: *${stake > 0 ? stake.toLocaleString() : 'tanpa taruhan'}*\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `@${num(mentioned)} ketik:\n✅ \`${prefix}petbattle terima\`\n❎ \`${prefix}petbattle tolak\`\n\n` +
        `_Berlaku ${REQUEST_TTL / 1000} detik._`,
        { mentions: [m.sender, mentioned] }
    )
}

module.exports = {
    config: pluginConfig,
    handler
}
// untuk pengujian saja (tidak ikut ter-enumerate oleh plugin loader)
Object.defineProperty(module.exports, '_simulate', { value: simulate, enumerable: false })
