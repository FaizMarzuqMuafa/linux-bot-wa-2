/**
 * petHelper.js — Logika pet (stat, hunger otomatis, bonus battle & pasif, telur, breeding)
 * Dipakai oleh pet.js, petshop.js, breeding.js, dan plugin RPG lain (dungeon, boss, arena, fishing, dst).
 *
 * Data pet di user:
 *   user.rpg.pet        = pet aktif  { type, name, level, exp, hunger, hungerAt, bond, lastPlay, lastTrain, uid, birth }
 *   user.rpg.petStorage = [pet, ...]  (pet cadangan, hunger dibekukan)
 *   user.rpg.petDex     = { [id]: true }
 */

const { PETS, RARITIES, HYBRIDS, getPet, rootOf, listByRarity } = require('./petData')

// ── Angka keseimbangan: ubah di sini kalau terlalu kuat / lemah ──
const BALANCE = {
    levelCap: 50,
    statGrowth: 0.1,       // stat = base * (1 + 0.1 * (level-1))
    battleAtk: 0.15,       // porsi attack pet yang masuk ke battle (pet = pendukung, bukan pengganti level)
    battleDef: 0.15,       // porsi defense pet
    battleHp: 0.6,         // HP bonus = defense pet * 0.6
    luckDiv: 200,          // luck 20 -> +10% peluang drop
    hungerPerHour: 5,      // hunger turun 5 / jam (hanya pet aktif)
    storageMax: 30,
    bondMax: 100,
    eggPrice: 15000,
    premiumEggPrice: 80000
}

function expNeeded(level) { return level * 100 }

function newUid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }

function createPet(id, name) {
    const d = getPet(id)
    if (!d) return null
    const t = Date.now()
    return {
        uid: newUid(), type: id, name: name || d.name,
        level: 1, exp: 0, hunger: 100, hungerAt: t, bond: 0,
        lastPlay: 0, lastTrain: 0, birth: t
    }
}

// Hunger turun otomatis sesuai waktu (dihitung saat dibaca, tanpa scheduler)
function syncHunger(pet) {
    const t = Date.now()
    if (typeof pet.hunger !== 'number') pet.hunger = 100
    if (!pet.hungerAt) { pet.hungerAt = t; return pet }
    const msPerPoint = 3600000 / BALANCE.hungerPerHour
    const drop = Math.floor((t - pet.hungerAt) / msPerPoint)
    if (drop > 0) {
        pet.hunger = Math.max(0, pet.hunger - drop)
        pet.hungerAt = pet.hunger === 0 ? t : pet.hungerAt + drop * msPerPoint
    }
    return pet
}

function ensureRpg(user) {
    if (!user.rpg) user.rpg = {}
    return user.rpg
}

function getActivePet(user) {
    const pet = user?.rpg?.pet
    if (!pet || !getPet(pet.type)) return null
    if (typeof pet.level !== 'number' || pet.level < 1) pet.level = 1
    if (typeof pet.exp !== 'number') pet.exp = 0
    if (typeof pet.bond !== 'number') pet.bond = 0
    if (!pet.uid) pet.uid = newUid()
    return syncHunger(pet)
}

function petStats(pet) {
    const d = getPet(pet.type)
    const lv = Math.min(Math.max(pet.level || 1, 1), BALANCE.levelCap)
    const m = 1 + BALANCE.statGrowth * (lv - 1)
    return {
        attack: Math.round(d.base.attack * m),
        defense: Math.round(d.base.defense * m),
        luck: Math.round(d.base.luck * m)
    }
}

function hungerFactor(pet) {
    const h = pet.hunger ?? 100
    if (h >= 60) return 1
    if (h >= 30) return 0.8
    if (h >= 10) return 0.6
    return 0.4
}

function hungerMood(pet) {
    const h = pet.hunger ?? 100
    if (h >= 70) return '😊 Kenyang'
    if (h >= 40) return '😐 Normal'
    if (h >= 10) return '😰 Lapar'
    return '😵 Lemas'
}

// ── Bonus untuk battle (dungeon / boss / arena) ──
function battleBonus(user) {
    const pet = getActivePet(user)
    if (!pet) return { attack: 0, defense: 0, hp: 0, luck: 0, pet: null }
    const s = petStats(pet)
    const hf = hungerFactor(pet)
    return {
        attack: Math.round(s.attack * BALANCE.battleAtk * hf),
        defense: Math.round(s.defense * BALANCE.battleDef * hf),
        hp: Math.round(s.defense * BALANCE.battleHp * hf),
        luck: Math.round(s.luck * hf),
        pet
    }
}

// ── Bonus pasif (rumahan): activity = fishing|mining|hunt|farm|wood|work|adventure|daily|battle ──
function petBonus(user, activity, kind) {
    const pet = getActivePet(user)
    if (!pet) return 1
    const d = getPet(pet.type)
    const hf = hungerFactor(pet)
    const bondF = 1 + (Math.min(pet.bond || 0, BALANCE.bondMax) / BALANCE.bondMax) * 0.5
    const levelF = 1 + (Math.min(pet.level, BALANCE.levelCap) - 1) * 0.01
    let total = 0
    for (const p of d.passives) {
        if (p.kind !== kind) continue
        if (p.act === activity || p.act === 'all') total += p.pct
    }
    return 1 + (total * hf * bondF * levelF) / 100
}

function applyBonus(user, activity, kind, value) {
    return Math.max(0, Math.round(value * petBonus(user, activity, kind)))
}

function petLabel(pet) {
    const d = getPet(pet.type)
    return `${d.icon} ${pet.name}`
}

// Satu baris ringkas untuk ditempel di hasil plugin lain
function petLine(user) {
    const pet = getActivePet(user)
    if (!pet) return ''
    return `🐾 ${petLabel(pet)} Lv.${pet.level} (${hungerMood(pet)})`
}

// Tambah exp pet, boleh naik banyak level sekaligus. Return jumlah level yang naik.
function addPetExp(pet, amount) {
    if (pet.level >= BALANCE.levelCap) return 0
    pet.exp = (pet.exp || 0) + Math.max(0, Math.floor(amount))
    let gained = 0
    while (pet.level < BALANCE.levelCap && pet.exp >= expNeeded(pet.level)) {
        pet.exp -= expNeeded(pet.level)
        pet.level++
        gained++
    }
    if (pet.level >= BALANCE.levelCap) pet.exp = 0
    return gained
}

function markDex(user, id) {
    const rpg = ensureRpg(user)
    if (!rpg.petDex) rpg.petDex = {}
    rpg.petDex[id] = true
    // pet lama yang dibuat sebelum sistem dex: tandai juga
    if (rpg.pet) rpg.petDex[rpg.pet.type] = true
    for (const p of rpg.petStorage || []) rpg.petDex[p.type] = true
}

// Beri pet ke user. Return { pet, where: 'active' | 'storage' } atau null kalau storage penuh.
function givePet(user, id, name) {
    const rpg = ensureRpg(user)
    const pet = createPet(id, name)
    if (!pet) return null
    if (!rpg.petStorage) rpg.petStorage = []
    if (!rpg.pet) {
        rpg.pet = pet
        markDex(user, id)
        return { pet, where: 'active' }
    }
    if (rpg.petStorage.length >= BALANCE.storageMax) return null
    rpg.petStorage.push(pet)
    markDex(user, id)
    return { pet, where: 'storage' }
}

function canReceivePet(user) {
    const rpg = user.rpg || {}
    return !rpg.pet || (rpg.petStorage || []).length < BALANCE.storageMax
}

function sellValue(pet) {
    const d = getPet(pet.type)
    const base = RARITIES[d.rarity].sell
    return Math.floor(base * (1 + (pet.level - 1) * 0.1))
}

// Undi telur. premium = peluang rarity tinggi lebih besar
function rollEgg(premium = false) {
    const keys = Object.keys(RARITIES)
    const w = keys.map(k => (premium ? RARITIES[k].premW : RARITIES[k].eggW))
    const total = w.reduce((a, b) => a + b, 0)
    let r = Math.random() * total
    let rarity = keys[0]
    for (let i = 0; i < keys.length; i++) {
        r -= w[i]
        if (r <= 0) { rarity = keys[i]; break }
    }
    let pool = Object.values(PETS).filter(p => p.egg && p.rarity === rarity)
    let idx = keys.indexOf(rarity)
    while (pool.length === 0 && idx > 0) {
        idx--
        pool = Object.values(PETS).filter(p => p.egg && p.rarity === keys[idx])
    }
    return pool[Math.floor(Math.random() * pool.length)].id
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

// Hasil breeding: hybrid khusus 15%, anak parent 50%, elemen sama 25%, mutasi telur 10%
function rollBaby(petA, petB) {
    const a = getPet(petA.type)
    const b = getPet(petB.type)
    const key = [petA.type, petB.type].sort().join('+')
    const r = Math.random()
    if (HYBRIDS[key] && r < 0.15) return pick(HYBRIDS[key])
    if (r < 0.65) return rootOf(pick([petA.type, petB.type]))
    if (r < 0.9) {
        const pool = Object.values(PETS).filter(p =>
            p.egg && (p.element === a.element || p.element === b.element) &&
            RARITIES[p.rarity].order <= 2)
        if (pool.length) return pick(pool).id
    }
    return rollEgg(false)
}

function bar(value, max, len = 10) {
    const f = Math.max(0, Math.min(len, Math.round((value / max) * len)))
    return '█'.repeat(f) + '░'.repeat(len - f)
}

// db.save() menulis SEMUA file JSON secara sinkron. Cukup tandai dirty (di-flush tiap 5 detik + saat shutdown).
function saveDb(db) {
    if (typeof db.markDirty === 'function') db.markDirty('users')
    else if (typeof db.save === 'function') db.save()
}

module.exports = {
    BALANCE, expNeeded, createPet, syncHunger, getActivePet, petStats,
    hungerFactor, hungerMood, battleBonus, petBonus, applyBonus,
    petLabel, petLine, addPetExp, markDex, givePet, canReceivePet,
    sellValue, rollEgg, rollBaby, bar, saveDb, ensureRpg
}
