import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
import * as globalDatabaseModule from "./globalDatabase.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict'

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const { saveGlobalDatabase } = globalDatabaseModule.default
import durableJson from './durableJson.js'
const { readJsonRecover, writeJsonDurable } = durableJson

const DB_DIR = path.join(__dirname, 'database')
const DB_FILE = path.join(DB_DIR, 'economy.json')

const MAX_ENERGY = 100
const ENERGY_REGEN_MS = 2 * 60 * 1000

const BANK_INTEREST = 0.01
const MAX_INTEREST_DAYS = 7

const DAILY_REWARD = 5000
const WEEKLY_REWARD = 25000
const MONTHLY_REWARD = 100000
const PLANT_GROW_MS = 5 * 60 * 1000
const BUSINESS_CLAIM_MS = 24 * 60 * 60 * 1000
const LOAN_MIN_AMOUNT = 1000
const LOAN_MAX_AMOUNT = 50000
const LOAN_FEE_RATE = 0.10

const SHOP = {
    bread: {
        name: 'Roti',
        price: 500,
        sell: 200,
        type: 'food',
        energy: 15
    },

    coffee: {
        name: 'Kopi',
        price: 1000,
        sell: 400,
        type: 'food',
        energy: 25
    },

    energydrink: {
        name: 'Energy Drink',
        price: 2500,
        sell: 1000,
        type: 'food',
        energy: 50
    },

    seed: {
        name: 'Bibit',
        price: 500,
        sell: 150,
        type: 'farm'
    },

    pickaxe: {
        name: 'Pickaxe',
        price: 5000,
        sell: 2000,
        type: 'tool',
        uses: 10
    },

    fishingrod: {
        name: 'Fishing Rod',
        price: 4000,
        sell: 1500,
        type: 'tool',
        uses: 10
    },

    axe: {
        name: 'Axe',
        price: 3500,
        sell: 1200,
        type: 'tool',
        uses: 10
    }
}

const SELLABLE = {
    fish: {
        name: 'Ikan',
        price: 1200
    },

    wood: {
        name: 'Kayu',
        price: 700
    },

    stone: {
        name: 'Batu',
        price: 500
    },

    iron: {
        name: 'Besi',
        price: 1800
    },

    gold: {
        name: 'Emas',
        price: 7000
    },

    coal: {
        name: 'Batu Bara',
        price: 1000
    },

    meat: {
        name: 'Daging',
        price: 1600
    },

    wheat: {
        name: 'Gandum',
        price: 1000
    },

    trash: {
        name: 'Sampah',
        price: 100
    },

    rareore: {
        name: 'Rare Ore',
        price: 15000
    }
}

const BUSINESSES = {
    warung: {
        name: 'Warung',
        price: 50000,
        min: 5000,
        max: 10000
    },

    toko: {
        name: 'Toko',
        price: 150000,
        min: 15000,
        max: 30000
    },

    tambang: {
        name: 'Perusahaan Tambang',
        price: 400000,
        min: 40000,
        max: 80000
    },

    perusahaan: {
        name: 'Perusahaan Besar',
        price: 1000000,
        min: 100000,
        max: 200000
    }
}

const ACHIEVEMENTS = {
    firstwork: {
        name: 'Pekerja Pemula',
        description: 'Bekerja 1 kali',
        reward: 1000,
        check: s => s.work >= 1
    },

    worker10: {
        name: 'Pekerja Rajin',
        description: 'Bekerja 10 kali',
        reward: 5000,
        check: s => s.work >= 10
    },

    worker100: {
        name: 'Budak Korporat',
        description: 'Bekerja 100 kali',
        reward: 50000,
        check: s => s.work >= 100
    },

    fisher10: {
        name: 'Nelayan',
        description: 'Memancing 10 kali',
        reward: 10000,
        check: s => s.fish >= 10
    },

    miner10: {
        name: 'Penambang',
        description: 'Mining 10 kali',
        reward: 15000,
        check: s => s.mine >= 10
    },

    farmer10: {
        name: 'Petani',
        description: 'Memanen 10 kali',
        reward: 10000,
        check: s => s.harvest >= 10
    },

    criminal10: {
        name: 'Kriminal',
        description: 'Crime 10 kali',
        reward: 10000,
        check: s => s.crime >= 10
    },

    rich100k: {
        name: 'Kaya',
        description: 'Memiliki 100.000',
        reward: 10000,
        check: (s, u) =>
            Number(u.money || 0) >= 100000
    },

    millionaire: {
        name: 'Jutawan',
        description: 'Memiliki 1.000.000',
        reward: 100000,
        check: (s, u) =>
            Number(u.money || 0) >= 1000000
    },

    businessowner: {
        name: 'Pengusaha',
        description: 'Memiliki bisnis',
        reward: 25000,
        check: s => Boolean(s.businessOwned)
    },

    trader: {
        name: 'Pedagang',
        description: 'Menjual 20 item',
        reward: 10000,
        check: s => s.sell >= 20
    }
}

function ensureDatabase() {
    fs.mkdirSync(DB_DIR, { recursive: true })

    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(
            DB_FILE,
            JSON.stringify({
                version: 1,
                users: {}
            }, null, 2)
        )
    }
}

function loadDatabase() {
    ensureDatabase()
    const result = readJsonRecover(DB_FILE, { fallback: { version: 1, users: {} } })
    const data = result.data
    return {
        version: 1,
        users: data && data.users && typeof data.users === 'object' ? data.users : {}
    }
}

const db = loadDatabase()

function saveDatabase() {
    ensureDatabase()
    writeJsonDurable(DB_FILE, db)
}

function ensureGlobalDB() {
    if (!global.db)
        global.db = {}

    if (!global.db.users)
        global.db.users = {}
}

function getWalletUser(jid) {
    ensureGlobalDB()

    if (!global.db.users[jid]) {
        global.db.users[jid] = {
            money: 0
        }
    }

    if (
        typeof global.db.users[jid].money !==
        'number'
    ) {
        global.db.users[jid].money =
            Number(global.db.users[jid].money) || 0
    }

    return global.db.users[jid]
}

function getUser(jid) {
    getWalletUser(jid)

    if (!db.users[jid]) {
        db.users[jid] = {
            bank: 0,

            xp: 0,
            level: 1,

            energy: MAX_ENERGY,
            lastEnergy: Date.now(),

            streak: {
                daily: 0,
                weekly: 0,
                monthly: 0
            },

            claims: {
                daily: 0,
                weekly: 0,
                monthly: 0
            },

            lastBankInterest: Date.now(),

            inventory: {},

            toolUses: {
                pickaxe: 0,
                fishingrod: 0,
                axe: 0
            },

            farm: {
                plots: 3,
                planted: []
            },

            business: null,

            loan: {
                amount: 0,
                due: 0
            },

            dailyStats: {
                date: '',
                work: 0,
                fish: 0,
                mine: 0,
                chop: 0,
                scavenge: 0,
                hunt: 0,
                sell: 0,
                transfer: 0,
                harvest: 0
            },

            mission: {
                date: '',
                type: '',
                target: 0,
                reward: 0,
                claimed: false
            },

            achievements: [],

            stats: {
                work: 0,
                crime: 0,
                rob: 0,
                fish: 0,
                mine: 0,
                chop: 0,
                scavenge: 0,
                hunt: 0,
                sell: 0,
                transfer: 0,
                harvest: 0,
                businessOwned: false,
                earned: 0,
                spent: 0
            }
        }

        saveDatabase()
    }

    const user = db.users[jid]
    user.bank = Math.max(0, Number(user.bank) || 0)
    user.xp = Math.max(0, Number(user.xp) || 0)
    user.level = Math.max(1, Number(user.level) || 1)
    user.energy = Math.max(0, Math.min(MAX_ENERGY, Number(user.energy ?? MAX_ENERGY) || 0))
    user.streak = { daily: 0, weekly: 0, monthly: 0, ...(user.streak && typeof user.streak === 'object' ? user.streak : {}) }
    user.claims = { daily: 0, weekly: 0, monthly: 0, ...(user.claims && typeof user.claims === 'object' ? user.claims : {}) }
    user.inventory = user.inventory && typeof user.inventory === 'object' && !Array.isArray(user.inventory) ? user.inventory : {}
    user.toolUses = { pickaxe: 0, fishingrod: 0, axe: 0, ...(user.toolUses && typeof user.toolUses === 'object' ? user.toolUses : {}) }
    user.farm = user.farm && typeof user.farm === 'object' ? user.farm : { plots: 3, planted: [] }
    user.farm.plots = Math.max(1, Math.floor(Number(user.farm.plots) || 3))
    user.farm.planted = Array.isArray(user.farm.planted) ? user.farm.planted : []
    user.loan = user.loan && typeof user.loan === 'object' ? user.loan : { amount: 0, due: 0 }
    user.loan.amount = Math.max(0, Number(user.loan.amount) || 0)
    user.loan.due = Math.max(0, Number(user.loan.due) || 0)
    user.dailyStats = { date: '', work: 0, fish: 0, mine: 0, chop: 0, scavenge: 0, hunt: 0, sell: 0, transfer: 0, harvest: 0, ...(user.dailyStats && typeof user.dailyStats === 'object' ? user.dailyStats : {}) }
    user.mission = { date: '', type: '', target: 0, reward: 0, claimed: false, ...(user.mission && typeof user.mission === 'object' ? user.mission : {}) }
    user.achievements = Array.isArray(user.achievements) ? user.achievements : []
    user.stats = { work: 0, crime: 0, rob: 0, fish: 0, mine: 0, chop: 0, scavenge: 0, hunt: 0, sell: 0, transfer: 0, harvest: 0, businessOwned: false, earned: 0, spent: 0, ...(user.stats && typeof user.stats === 'object' ? user.stats : {}) }
    user.cooldowns = user.cooldowns && typeof user.cooldowns === 'object' ? user.cooldowns : {}

    refreshEnergy(user)
    applyBankInterest(jid, user)
    return user
}

function refreshEnergy(user) {
    const now = Date.now()

    if (!user.lastEnergy) {
        user.lastEnergy = now
        return
    }

    const elapsed =
        now - user.lastEnergy

    const regen =
        Math.floor(
            elapsed /
            ENERGY_REGEN_MS
        )

    if (regen <= 0)
        return

    user.energy =
        Math.min(
            MAX_ENERGY,
            Number(user.energy || 0) + regen
        )

    user.lastEnergy =
        now -
        (
            elapsed %
            ENERGY_REGEN_MS
        )
}

function applyBankInterest(jid, user) {
    if (!user.lastBankInterest) {
        user.lastBankInterest =
            Date.now()

        return
    }

    const days =
        Math.floor(
            (
                Date.now() -
                user.lastBankInterest
            ) /
            86400000
        )

    if (days <= 0)
        return

    const interestDays =
        Math.min(
            days,
            MAX_INTEREST_DAYS
        )

    if (user.bank > 0) {
        const interest =
            Math.floor(
                user.bank *
                BANK_INTEREST *
                interestDays
            )

        if (interest > 0) {
            getWalletUser(jid)

            user.bank +=
                interest
        }
    }

    user.lastBankInterest =
        Date.now()

    saveDatabase()
}

function now() {
    return Date.now()
}

function dayKey() {
    return new Intl.DateTimeFormat(
        'en-CA',
        {
            timeZone: 'Asia/Jakarta'
        }
    ).format(new Date())
}

function monthKey() {
    return dayKey().slice(0, 7)
}

function shiftDateKey(key, offset) {
    const [year, month, day] = String(key).split('-').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day + offset))
    return date.toISOString().slice(0, 10)
}

function weekKey() {
    const today = dayKey()
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay()
    const offset = weekday === 0 ? -6 : 1 - weekday
    return shiftDateKey(today, offset)
}

function formatMoney(value) {
    return Number(value || 0)
        .toLocaleString('id-ID')
}

function parseAmount(value, balance) {
    if (!value)
        return null

    let text =
        String(value)
            .trim()
            .toLowerCase()

    if (
        text === 'all' ||
        text === 'semua'
    ) {
        const amount =
            Math.floor(balance)

        return amount > 0
            ? amount
            : null
    }

    const match =
        text.match(
            /^(\d+(?:\.\d+)?)(k|m|b)?$/i
        )

    if (!match)
        return null

    let amount =
        Number(match[1])

    const unit =
        match[2]

    if (unit === 'k')
        amount *= 1000

    if (unit === 'm')
        amount *= 1000000

    if (unit === 'b')
        amount *= 1000000000

    amount =
        Math.floor(amount)

    if (
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return null
    }

    if (amount > balance)
        return null

    return amount
}

function getBalance(jid) {
    return Math.max(
        0,
        Number(
            getWalletUser(jid).money
        ) || 0
    )
}

function addMoney(jid, amount) {
    const user =
        getWalletUser(jid)

    const value =
        Math.floor(
            Number(amount || 0)
        )

    user.money =
        Math.max(
            0,
            Number(user.money || 0) +
            value
        )

    saveGlobalDatabase()
    return user.money
}

function applyMoneyTransaction(jid, amount, key, reason = '') {
    const userJid = String(jid || '').trim()
    const txKey = String(key || '').trim()
    const delta = Number(amount)
    if (!userJid || !txKey || !Number.isSafeInteger(delta) || delta === 0) {
        throw new Error('Transaksi saldo tidak valid (JID, nominal, atau kunci transaksi).')
    }
    ensureGlobalDB()
    if (!global.db.moneyTransactions || typeof global.db.moneyTransactions !== 'object' || Array.isArray(global.db.moneyTransactions)) {
        global.db.moneyTransactions = {}
    }
    const existing = global.db.moneyTransactions[txKey]
    if (existing) {
        return { applied: false, duplicate: true, balance: getBalance(userJid), transaction: existing }
    }
    const user = getWalletUser(userJid)
    const before = Math.max(0, Number(user.money || 0))
    if (delta < 0 && before < Math.abs(delta)) {
        return { applied: false, insufficient: true, balance: before }
    }
    const after = before + delta
    if (!Number.isSafeInteger(after) || after < 0) throw new Error('Hasil perubahan saldo tidak valid.')

    user.money = after
    const record = { key: txKey, jid: userJid, amount: delta, before, after, reason: String(reason || ''), createdAt: Date.now() }
    global.db.moneyTransactions[txKey] = record
    const saved = saveGlobalDatabase()
    if (!saved) {
        user.money = before
        delete global.db.moneyTransactions[txKey]
        throw new Error('Gagal menyimpan perubahan saldo secara persisten; transaksi dibatalkan.')
    }
    return { applied: true, duplicate: false, balance: after, transaction: record }
}

function addXP(jid, amount) {
    const user =
        getUser(jid)

    user.xp +=
        Math.max(
            0,
            Math.floor(amount || 0)
        )

    let levelUps = 0

    while (
        user.xp >=
        xpRequired(user.level)
    ) {
        user.xp -=
            xpRequired(user.level)

        user.level += 1

        levelUps++

        user.energy =
            MAX_ENERGY
    }

    if (levelUps > 0) {
        addMoney(
            jid,
            levelUps * 500
        )
    }

    saveDatabase()

    return {
        level:
            user.level,

        levelUps,
        xp:
            user.xp,

        next:
            xpRequired(user.level)
    }
}

function xpRequired(level) {
    return (
        100 +
        ((level - 1) * 75)
    )
}

function consumeEnergy(jid, amount) {
    const user =
        getUser(jid)

    if (
        user.energy <
        amount
    ) {
        return false
    }

    user.energy -=
        amount

    saveDatabase()

    return true
}

function cooldownRemaining(
    user,
    key,
    duration
) {
    if (!user.cooldowns)
        user.cooldowns = {}

    const last =
        Number(
            user.cooldowns[key] || 0
        )

    const remaining =
        duration -
        (
            Date.now() -
            last
        )

    return Math.max(
        0,
        remaining
    )
}

function setCooldown(
    user,
    key
) {
    if (!user.cooldowns)
        user.cooldowns = {}

    user.cooldowns[key] =
        Date.now()
}

function random(min, max) {
    return Math.floor(
        Math.random() *
        (max - min + 1)
    ) + min
}

function chance(percent) {
    return (
        Math.random() * 100
    ) < percent
}

function addInventory(
    user,
    item,
    amount
) {
    if (!user.inventory[item])
        user.inventory[item] = 0

    user.inventory[item] +=
        amount

    if (
        user.inventory[item] <= 0
    ) {
        delete user.inventory[item]
    }
}

function hasItem(
    user,
    item,
    amount = 1
) {
    return (
        Number(
            user.inventory[item] || 0
        ) >= amount
    )
}

function consumeItem(
    user,
    item,
    amount = 1
) {
    if (
        !hasItem(
            user,
            item,
            amount
        )
    ) {
        return false
    }

    user.inventory[item] -=
        amount

    if (
        user.inventory[item] <= 0
    ) {
        delete user.inventory[item]
    }

    return true
}

function consumeTool(
    user,
    tool
) {
    if (
        Number(
            user.toolUses[tool] || 0
        ) <= 0
    ) {
        return false
    }

    user.toolUses[tool]--

    return true
}

function markActivity(
    user,
    key
) {
    if (!user.stats[key])
        user.stats[key] = 0

    user.stats[key]++

    const current =
        dayKey()

    if (
        user.dailyStats.date !==
        current
    ) {
        user.dailyStats = {
            date: current,
            work: 0,
            fish: 0,
            mine: 0,
            chop: 0,
            scavenge: 0,
            hunt: 0,
            sell: 0,
            transfer: 0,
            harvest: 0
        }
    }

    if (
        typeof user.dailyStats[key] ===
        'number'
    ) {
        user.dailyStats[key]++
    }
}

function ensureMission(user) {
    const today =
        dayKey()

    if (
        user.mission.date ===
        today
    ) {
        return user.mission
    }

    const missions = [
        {
            type: 'work',
            target: 3,
            reward: 5000
        },

        {
            type: 'fish',
            target: 3,
            reward: 7000
        },

        {
            type: 'mine',
            target: 3,
            reward: 8000
        },

        {
            type: 'chop',
            target: 3,
            reward: 6000
        },

        {
            type: 'sell',
            target: 5,
            reward: 7500
        },

        {
            type: 'harvest',
            target: 2,
            reward: 9000
        }
    ]

    const index =
        Math.floor(
            Math.random() *
            missions.length
        )

    const mission =
        missions[index]

    user.mission = {
        date: today,
        type: mission.type,
        target: mission.target,
        reward: mission.reward,
        claimed: false
    }

    saveDatabase()

    return user.mission
}

function missionProgress(user) {
    const mission =
        ensureMission(user)

    return Math.min(
        mission.target,
        Number(
            user.dailyStats[
                mission.type
            ] || 0
        )
    )
}

function checkAchievements(jid) {
    const user =
        getUser(jid)

    const wallet =
        getWalletUser(jid)

    const unlocked = []

    for (
        const [id, achievement]
        of Object.entries(ACHIEVEMENTS)
    ) {
        if (
            user.achievements
                .includes(id)
        ) {
            continue
        }

        if (
            achievement.check(
                user.stats,
                wallet
            )
        ) {
            user.achievements.push(id)

            addMoney(
                jid,
                achievement.reward
            )

            unlocked.push(
                achievement
            )
        }
    }

    if (unlocked.length > 0)
        saveDatabase()

    return unlocked
}

function profile(jid) {
    const user =
        getUser(jid)

    const wallet =
        getBalance(jid)

    return {
        wallet,
        bank:
            Number(user.bank || 0),

        total:
            wallet +
            Number(user.bank || 0),

        level:
            user.level,

        xp:
            user.xp,

        nextXp:
            xpRequired(
                user.level
            ),

        energy:
            user.energy,

        maxEnergy:
            MAX_ENERGY,

        streak:
            user.streak,

        business:
            user.business,

        loan:
            user.loan,

        achievements:
            user.achievements.length
    }
}

function daily(jid) {
    const user =
        getUser(jid)

    const today =
        dayKey()

    const last =
        Number(
            user.claims.daily || 0
        )

    const lastDate =
        last
            ? new Date(last)
                .toLocaleDateString(
                    'en-CA',
                    {
                        timeZone:
                            'Asia/Jakarta'
                    }
                )
            : null

    if (
        lastDate ===
        today
    ) {
        return {
            ok: false,
            error: 'CLAIMED'
        }
    }

    const yesterdayKey = shiftDateKey(today, -1)

    if (
        lastDate ===
        yesterdayKey
    ) {
        user.streak.daily++
    } else {
        user.streak.daily = 1
    }

    const bonus =
        Math.min(
            user.streak.daily * 500,
            10000
        )

    const reward =
        DAILY_REWARD +
        bonus

    user.claims.daily =
        Date.now()

    addMoney(
        jid,
        reward
    )

    addXP(
        jid,
        25
    )

    saveDatabase()

    return {
        ok: true,
        reward,
        streak:
            user.streak.daily
    }
}

function weekly(jid) {
    const user =
        getUser(jid)

    const key =
        weekKey()

    const stored =
        user.claims.weeklyKey

    if (stored === key) {
        return {
            ok: false,
            error: 'CLAIMED'
        }
    }

    user.claims.weeklyKey =
        key

    user.streak.weekly++

    addMoney(
        jid,
        WEEKLY_REWARD
    )

    addXP(
        jid,
        100
    )

    saveDatabase()

    return {
        ok: true,
        reward:
            WEEKLY_REWARD,
        streak:
            user.streak.weekly
    }
}

function monthly(jid) {
    const user =
        getUser(jid)

    const key =
        monthKey()

    if (
        user.claims.monthlyKey ===
        key
    ) {
        return {
            ok: false,
            error: 'CLAIMED'
        }
    }

    user.claims.monthlyKey =
        key

    user.streak.monthly++

    addMoney(
        jid,
        MONTHLY_REWARD
    )

    addXP(
        jid,
        300
    )

    saveDatabase()

    return {
        ok: true,
        reward:
            MONTHLY_REWARD,
        streak:
            user.streak.monthly
    }
}

function work(jid) {
    const user =
        getUser(jid)

    const cd =
        cooldownRemaining(
            user,
            'work',
            5 * 60 * 1000
        )

    if (cd > 0) {
        return {
            ok: false,
            error: 'COOLDOWN',
            remaining: cd
        }
    }

    if (
        !consumeEnergy(
            jid,
            10
        )
    ) {
        return {
            ok: false,
            error: 'ENERGY'
        }
    }

    const jobs = [
        'mengantar paket',
        'menjadi programmer',
        'berjualan makanan',
        'menjadi teknisi',
        'menjadi driver',
        'bekerja di kantor',
        'menjadi freelancer'
    ]

    const job =
        jobs[
            random(
                0,
                jobs.length - 1
            )
        ]

    const reward =
        random(
            2500,
            7000
        )

    setCooldown(
        user,
        'work'
    )

    addMoney(
        jid,
        reward
    )

    addXP(
        jid,
        35
    )

    user.stats.earned +=
        reward

    markActivity(
        user,
        'work'
    )

    const achievements =
        checkAchievements(jid)

    saveDatabase()

    return {
        ok: true,
        job,
        reward,
        level:
            user.level,
        achievements
    }
}

function crime(jid) {
    const user =
        getUser(jid)

    const cd =
        cooldownRemaining(
            user,
            'crime',
            10 * 60 * 1000
        )

    if (cd > 0) {
        return {
            ok: false,
            error: 'COOLDOWN',
            remaining: cd
        }
    }

    if (
        !consumeEnergy(
            jid,
            20
        )
    ) {
        return {
            ok: false,
            error: 'ENERGY'
        }
    }

    setCooldown(
        user,
        'crime'
    )

    markActivity(
        user,
        'crime'
    )

    const success =
        chance(55)

    if (success) {
        const reward =
            random(
                5000,
                20000
            )

        addMoney(
            jid,
            reward
        )

        user.stats.earned +=
            reward

        addXP(
            jid,
            50
        )

        checkAchievements(jid)

        saveDatabase()

        return {
            ok: true,
            success: true,
            reward
        }
    }

    const fine =
        Math.min(
            random(
                1000,
                5000
            ),
            getBalance(jid)
        )

    addMoney(
        jid,
        -fine
    )

    addXP(
        jid,
        15
    )

    saveDatabase()

    return {
        ok: true,
        success: false,
        fine
    }
}

function rob(
    jid,
    target
) {
    const user =
        getUser(jid)

    const cd =
        cooldownRemaining(
            user,
            'rob',
            20 * 60 * 1000
        )

    if (cd > 0) {
        return {
            ok: false,
            error: 'COOLDOWN',
            remaining: cd
        }
    }

    if (jid === target) {
        return {
            ok: false,
            error: 'SELF'
        }
    }

    const targetWallet =
        getWalletUser(target)

    const targetMoney =
        Number(
            targetWallet.money || 0
        )

    if (targetMoney < 1000) {
        return {
            ok: false,
            error: 'POOR'
        }
    }

    if (
        !consumeEnergy(
            jid,
            25
        )
    ) {
        return {
            ok: false,
            error: 'ENERGY'
        }
    }

    setCooldown(
        user,
        'rob'
    )

    markActivity(
        user,
        'rob'
    )

    if (chance(45)) {
        const amount =
            Math.min(
                targetMoney,
                random(
                    1000,
                    Math.max(
                        1000,
                        Math.floor(
                            targetMoney *
                            0.25
                        )
                    )
                )
            )

        targetWallet.money -=
            amount

        addMoney(
            jid,
            amount
        )

        user.stats.earned +=
            amount

        addXP(
            jid,
            60
        )

        checkAchievements(jid)

        saveDatabase()

        return {
            ok: true,
            success: true,
            amount
        }
    }

    const fine =
        Math.min(
            random(
                1000,
                5000
            ),
            getBalance(jid)
        )

    addMoney(
        jid,
        -fine
    )

    saveDatabase()

    return {
        ok: true,
        success: false,
        fine
    }
}

function transfer(
    from,
    to,
    amount
) {
    if (from === to) {
        return {
            ok: false,
            error: 'SELF'
        }
    }

    if (
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return {
            ok: false,
            error: 'AMOUNT'
        }
    }

    const balance =
        getBalance(from)

    if (balance < amount) {
        return {
            ok: false,
            error: 'BALANCE',
            balance
        }
    }

    const sender =
        getUser(from)

    addMoney(
        from,
        -amount
    )

    addMoney(
        to,
        amount
    )

    sender.stats.transfer++

    markActivity(
        sender,
        'transfer'
    )

    saveDatabase()

    return {
        ok: true,
        amount,
        balance:
            getBalance(from)
    }
}

function deposit(
    jid,
    amount
) {
    const user =
        getUser(jid)

    const balance =
        getBalance(jid)

    if (balance < amount) {
        return {
            ok: false,
            error: 'BALANCE',
            balance
        }
    }

    addMoney(
        jid,
        -amount
    )

    user.bank +=
        amount

    saveDatabase()

    return {
        ok: true,
        amount,
        bank:
            user.bank,
        balance:
            getBalance(jid)
    }
}

function withdraw(
    jid,
    amount
) {
    const user =
        getUser(jid)

    if (
        user.bank <
        amount
    ) {
        return {
            ok: false,
            error: 'BANK_BALANCE',
            bank:
                user.bank
        }
    }

    user.bank -=
        amount

    addMoney(
        jid,
        amount
    )

    saveDatabase()

    return {
        ok: true,
        amount,
        bank:
            user.bank,
        balance:
            getBalance(jid)
    }
}

function shop() {
    return SHOP
}

function buy(
    jid,
    item,
    amount
) {
    const user =
        getUser(jid)

    item =
        String(item || '')
            .toLowerCase()

    const product =
        SHOP[item]

    if (!product) {
        return {
            ok: false,
            error: 'ITEM'
        }
    }

    const total =
        product.price *
        amount

    if (
        !Number.isSafeInteger(total) ||
        amount <= 0
    ) {
        return {
            ok: false,
            error: 'AMOUNT'
        }
    }

    const balance =
        getBalance(jid)

    if (
        balance <
        total
    ) {
        return {
            ok: false,
            error: 'BALANCE',
            balance
        }
    }

    addMoney(
        jid,
        -total
    )

    user.stats.spent +=
        total

    if (
        product.type ===
        'tool'
    ) {
        user.toolUses[item] =
            Number(
                user.toolUses[item] || 0
            ) +
            (
                product.uses *
                amount
            )
    } else {
        addInventory(
            user,
            item,
            amount
        )
    }

    saveDatabase()

    return {
        ok: true,
        item,
        amount,
        total,
        balance:
            getBalance(jid)
    }
}

function sell(
    jid,
    item,
    amount
) {
    const user =
        getUser(jid)

    item =
        String(item || '')
            .toLowerCase()

    const product =
        SELLABLE[item]

    if (!product) {
        return {
            ok: false,
            error: 'ITEM'
        }
    }

    if (
        !hasItem(
            user,
            item,
            amount
        )
    ) {
        return {
            ok: false,
            error: 'INVENTORY'
        }
    }

    consumeItem(
        user,
        item,
        amount
    )

    const total =
        product.price *
        amount

    addMoney(
        jid,
        total
    )

    user.stats.earned +=
        total

    markActivity(
        user,
        'sell'
    )

    addXP(
        jid,
        20
    )

    const achievements =
        checkAchievements(jid)

    saveDatabase()

    return {
        ok: true,
        item,
        amount,
        total,
        achievements
    }
}

function msToText(value) {
    const ms = Math.max(0, Number(value) || 0)
    const totalSeconds = Math.ceil(ms / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    if (hours) return `${hours} jam ${minutes} menit`
    if (minutes) return `${minutes} menit ${seconds} detik`
    return `${seconds} detik`
}

function resetDailyStats(user) {
    if (user.dailyStats.date === dayKey()) return
    user.dailyStats = {
        date: dayKey(), work: 0, fish: 0, mine: 0, chop: 0,
        scavenge: 0, hunt: 0, sell: 0, transfer: 0, harvest: 0
    }
}

function getInventory(jid) {
    const user = getUser(jid)
    return {
        items: { ...user.inventory },
        tools: {
            pickaxe: Math.max(0, Number(user.toolUses.pickaxe) || 0),
            fishingrod: Math.max(0, Number(user.toolUses.fishingrod) || 0),
            axe: Math.max(0, Number(user.toolUses.axe) || 0)
        }
    }
}

function getMission(jid) {
    const user = getUser(jid)
    resetDailyStats(user)
    const mission = ensureMission(user)
    return {
        type: mission.type,
        target: Number(mission.target) || 0,
        reward: Number(mission.reward) || 0,
        progress: missionProgress(user),
        claimed: Boolean(mission.claimed)
    }
}

function claimMission(jid) {
    const user = getUser(jid)
    resetDailyStats(user)
    const mission = ensureMission(user)
    const progress = missionProgress(user)
    const target = Number(mission.target) || 0
    if (mission.claimed) return { ok: false, error: 'CLAIMED', progress, target }
    if (!target || progress < target) return { ok: false, error: 'PROGRESS', progress, target }
    mission.claimed = true
    const reward = Math.max(0, Number(mission.reward) || 0)
    addMoney(jid, reward)
    user.stats.earned += reward
    addXP(jid, 30)
    saveDatabase()
    return { ok: true, reward, progress, target }
}

function getAchievements(jid) {
    const user = getUser(jid)
    return Object.entries(ACHIEVEMENTS).map(([id, achievement]) => ({
        id,
        name: achievement.name,
        description: achievement.description,
        reward: achievement.reward,
        unlocked: user.achievements.includes(id)
    }))
}

function leaderboard(limit = 10) {
    const count = Math.max(1, Math.min(100, Math.floor(Number(limit) || 10)))
    return Object.keys(db.users)
        .map(jid => {
            const user = getUser(jid)
            return { jid, total: getBalance(jid) + Math.max(0, Number(user.bank) || 0), level: Math.max(1, Number(user.level) || 1) }
        })
        .sort((a, b) => b.total - a.total || b.level - a.level)
        .slice(0, count)
}

function businessList() {
    return Object.fromEntries(Object.entries(BUSINESSES).map(([key, value]) => [key, { ...value }]))
}

function buyBusiness(jid, type) {
    const user = getUser(jid)
    const key = String(type || '').trim().toLowerCase()
    const business = BUSINESSES[key]
    if (!business) return { ok: false, error: 'BUSINESS' }
    if (user.business) return { ok: false, error: 'OWNED' }
    const balance = getBalance(jid)
    if (balance < business.price) return { ok: false, error: 'BALANCE', balance, business: { ...business } }
    addMoney(jid, -business.price)
    user.stats.spent += business.price
    user.stats.businessOwned = true
    user.business = { type: key, ...business, purchasedAt: now(), lastClaim: now() }
    saveDatabase()
    return { ok: true, business: { ...user.business }, balance: getBalance(jid) }
}

function claimBusiness(jid) {
    const user = getUser(jid)
    const business = user.business
    if (!business) return { ok: false, error: 'NO_BUSINESS' }
    const config = BUSINESSES[business.type] || business
    const lastClaim = Math.max(0, Number(business.lastClaim || business.purchasedAt) || 0)
    const remaining = BUSINESS_CLAIM_MS - (now() - lastClaim)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    const minimum = Math.max(0, Number(config.min) || 0)
    const maximum = Math.max(minimum, Number(config.max) || minimum)
    const reward = random(minimum, maximum)
    business.lastClaim = now()
    addMoney(jid, reward)
    user.stats.earned += reward
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, reward, nextClaim: business.lastClaim + BUSINESS_CLAIM_MS }
}

function loan(jid, amount) {
    const user = getUser(jid)
    const value = Math.floor(Number(amount) || 0)
    if (Number(user.loan.amount) > 0) return { ok: false, error: 'HAS_LOAN', amount: user.loan.amount }
    if (!Number.isSafeInteger(value) || value < LOAN_MIN_AMOUNT) return { ok: false, error: 'LIMIT', minLoan: LOAN_MIN_AMOUNT, maxLoan: LOAN_MAX_AMOUNT }
    if (value > LOAN_MAX_AMOUNT) return { ok: false, error: 'LIMIT', maxLoan: LOAN_MAX_AMOUNT }
    const fee = Math.ceil(value * LOAN_FEE_RATE)
    const total = value + fee
    user.loan = { amount: total, due: now() + 7 * 24 * 60 * 60 * 1000, principal: value, fee }
    addMoney(jid, value)
    saveDatabase()
    return { ok: true, received: value, fee, total, due: user.loan.due }
}

function repayLoan(jid, amount) {
    const user = getUser(jid)
    const debt = Math.max(0, Number(user.loan.amount) || 0)
    const value = Math.floor(Number(amount) || 0)
    const balance = getBalance(jid)
    if (!Number.isSafeInteger(value) || value <= 0 || value > balance) return { ok: false, error: 'BALANCE', balance }
    if (debt <= 0) return { ok: false, error: 'NO_LOAN', balance }
    const paid = Math.min(value, debt)
    addMoney(jid, -paid)
    user.loan.amount = debt - paid
    if (user.loan.amount === 0) user.loan = { amount: 0, due: 0 }
    saveDatabase()
    return { ok: true, paid, remaining: user.loan.amount, balance: getBalance(jid) }
}

function rest(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'rest', 5 * 60 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (user.energy >= MAX_ENERGY) return { ok: false, error: 'FULL' }
    const restored = Math.min(30, MAX_ENERGY - user.energy)
    user.energy += restored
    setCooldown(user, 'rest')
    saveDatabase()
    return { ok: true, restored, energy: user.energy }
}

function scavenge(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'scavenge', 90 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (!consumeEnergy(jid, 5)) return { ok: false, error: 'ENERGY' }
    setCooldown(user, 'scavenge')
    const item = pickScavengeItem()
    const amount = random(1, 3)
    addInventory(user, item, amount)
    markActivity(user, 'scavenge')
    addXP(jid, 5)
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, item: SELLABLE[item]?.name || SHOP[item]?.name || item, itemId: item, amount }
}

function pickScavengeItem() {
    return ['trash', 'wood', 'stone', 'coal', 'seed'][random(0, 4)]
}

function hunting(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'hunt', 35 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (!consumeEnergy(jid, 15)) return { ok: false, error: 'ENERGY' }
    setCooldown(user, 'hunt')
    markActivity(user, 'hunt')
    const success = chance(75)
    if (!success) { saveDatabase(); return { ok: true, success: false, amount: 0 } }
    const amount = random(1, 3)
    addInventory(user, 'meat', amount)
    addXP(jid, 15)
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, success: true, amount }
}

function mining(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'mine', 45 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (Number(user.toolUses.pickaxe || 0) <= 0) return { ok: false, error: 'TOOL' }
    if (!consumeEnergy(jid, 20)) return { ok: false, error: 'ENERGY' }
    consumeTool(user, 'pickaxe')
    setCooldown(user, 'mine')
    markActivity(user, 'mine')
    const ores = ['stone', 'iron', 'coal', 'gold', 'rareore']
    const weights = [40, 28, 20, 10, 2]
    const loot = []
    const rolls = random(1, 2)
    for (let index = 0; index < rolls; index++) {
        let roll = random(1, 100)
        let picked = ores[0]
        for (let i = 0; i < weights.length; i++) {
            roll -= weights[i]
            if (roll <= 0) { picked = ores[i]; break }
        }
        const amount = picked === 'rareore' ? 1 : random(1, 3)
        addInventory(user, picked, amount)
        const existing = loot.find(entry => entry.item === (SELLABLE[picked]?.name || picked))
        if (existing) existing.amount += amount
        else loot.push({ item: SELLABLE[picked]?.name || picked, amount })
    }
    addXP(jid, 18)
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, loot, toolLeft: Number(user.toolUses.pickaxe) || 0 }
}

function fishing(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'fish', 45 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (Number(user.toolUses.fishingrod || 0) <= 0) return { ok: false, error: 'TOOL' }
    if (!consumeEnergy(jid, 15)) return { ok: false, error: 'ENERGY' }
    consumeTool(user, 'fishingrod')
    setCooldown(user, 'fish')
    markActivity(user, 'fish')
    const loot = []
    if (chance(80)) {
        const amount = random(1, 3)
        addInventory(user, 'fish', amount)
        loot.push({ item: 'Ikan', amount })
        addXP(jid, 15)
        checkAchievements(jid)
    }
    saveDatabase()
    return { ok: true, loot, toolLeft: Number(user.toolUses.fishingrod) || 0 }
}

function chopping(jid) {
    const user = getUser(jid)
    const remaining = cooldownRemaining(user, 'chop', 40 * 1000)
    if (remaining > 0) return { ok: false, error: 'COOLDOWN', remaining }
    if (Number(user.toolUses.axe || 0) <= 0) return { ok: false, error: 'TOOL' }
    if (!consumeEnergy(jid, 15)) return { ok: false, error: 'ENERGY' }
    consumeTool(user, 'axe')
    setCooldown(user, 'chop')
    markActivity(user, 'chop')
    const amount = random(2, 5)
    addInventory(user, 'wood', amount)
    addXP(jid, 12)
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, loot: [{ item: 'Kayu', amount }], toolLeft: Number(user.toolUses.axe) || 0 }
}

function farmStatus(jid) {
    const user = getUser(jid)
    const planted = user.farm.planted
    const ready = planted.filter(plant => now() - Number(plant.plantedAt || 0) >= PLANT_GROW_MS)
    return { plots: user.farm.plots, planted: planted.length, ready: ready.length, available: Math.max(0, user.farm.plots - planted.length) }
}

function plant(jid, amount = 1) {
    const user = getUser(jid)
    const count = Math.floor(Number(amount) || 0)
    if (!Number.isSafeInteger(count) || count <= 0) return { ok: false, error: 'AMOUNT' }
    const available = Math.max(0, user.farm.plots - user.farm.planted.length)
    if (count > available) return { ok: false, error: 'NO_PLOT' }
    if (!hasItem(user, 'seed', count)) return { ok: false, error: 'SEED' }
    consumeItem(user, 'seed', count)
    const plantedAt = now()
    for (let index = 0; index < count; index++) user.farm.planted.push({ plantedAt, quantity: 1 })
    saveDatabase()
    return { ok: true, amount: count, plantedAt, readyAt: plantedAt + PLANT_GROW_MS }
}

function harvest(jid) {
    const user = getUser(jid)
    const ready = user.farm.planted.filter(plant => now() - Number(plant.plantedAt || 0) >= PLANT_GROW_MS)
    if (!ready.length) return { ok: false, error: 'NOT_READY' }
    user.farm.planted = user.farm.planted.filter(plant => now() - Number(plant.plantedAt || 0) < PLANT_GROW_MS)
    const amount = ready.reduce((sum, plant) => sum + random(2, 4) * Math.max(1, Number(plant.quantity) || 1), 0)
    addInventory(user, 'wheat', amount)
    markActivity(user, 'harvest')
    addXP(jid, 20)
    checkAchievements(jid)
    saveDatabase()
    return { ok: true, amount }
}

function useItem(jid, item, amount = 1) {
    const user = getUser(jid)
    const key = String(item || '').trim().toLowerCase()
    const count = Math.floor(Number(amount) || 0)
    const product = SHOP[key]
    if (!product || product.type !== 'food' || !Number.isSafeInteger(count) || count <= 0) {
        return { ok: false, error: 'NOT_USABLE' }
    }
    if (!hasItem(user, key, 1)) return { ok: false, error: 'INVENTORY' }
    if (user.energy >= MAX_ENERGY) return { ok: false, error: 'FULL_ENERGY' }
    const capacity = MAX_ENERGY - user.energy
    const used = Math.min(count, Math.ceil(capacity / product.energy), Number(user.inventory[key]) || 0)
    if (used <= 0) return { ok: false, error: 'INVENTORY' }
    consumeItem(user, key, used)
    const restored = Math.min(capacity, product.energy * used)
    user.energy += restored
    saveDatabase()
    return { ok: true, energy: restored, current: user.energy, used }
}

export default {
    SHOP,
    SELLABLE,
    getUser,
    getBalance,
    addMoney,
    applyMoneyTransaction,
    formatMoney,
    parseAmount,
    profile,
    daily,
    weekly,
    monthly,
    work,
    crime,
    rob,
    transfer,
    deposit,
    withdraw,
    shop,
    buy,
    sell,
    useItem,
    getInventory,
    getMission,
    claimMission,
    getAchievements,
    leaderboard,
    businessList,
    buyBusiness,
    claimBusiness,
    loan,
    repayLoan,
    rest,
    scavenge,
    hunting,
    mining,
    fishing,
    chopping,
    farmStatus,
    plant,
    harvest,
    msToText,
    saveDatabase
}
