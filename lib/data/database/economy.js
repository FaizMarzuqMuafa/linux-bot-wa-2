/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Creator      : YannRzy Tech
 * Owner        : ImYanXian
 * Recode       : (Your Name)
 *
 * Developer Channels:
 * • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
 *
 * Info Update Kaguya Channels:
 * • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
 *
 * License      : Proprietary (lihat LICENSE)
 * Copyright © YannRzy Tech 2026
 * All Rights Reserved.
 *
 * Dilarang menghapus credit, menjual ulang, atau menyebarkan
 * script ini tanpa izin tertulis dari YannRzy Tech.
 **/

import { todayKey } from './persistence.js'


export const SHOP = {
    weapon: {
        title: 'Weapon ⚔️',
        items: { 'pedang kayu': 500, 'belati baja': 1000, 'busur elven': 1200 }
    },
    armor: {
        title: 'Armor 🛡️',
        items: { 'tameng kayu': 600, 'armor kulit': 900 }
    },
    potion: {
        title: 'Potion 🧪',
        items: { ramuan: 150, elixirlife: 750 }
    },
    material: {
        title: 'Material 🧱',
        items: { tulang: 80, kulit: 80, daging: 60 }
    },
    key: {
        title: 'Key Item 🔑',
        items: { kunci: 300 }
    },
    mystic: {
        title: 'Mystic ✨',
        items: { scrollclass: 500, stonebless: 350, essencexp: 400, spiritcore: 1000 }
    },
    mount: {
        title: 'Pet & Mount 🐾',
        items: { kuda: 2000 }
    }
}
export const SHOP_ALIAS = { weapon: 'weapon', senjata: 'weapon', armor: 'armor', potion: 'potion', ramuan: 'potion', material: 'material', bahan: 'material', key: 'key', keyitem: 'key', kunci: 'key', mystic: 'mystic', mount: 'mount', pet: 'mount', petmount: 'mount' }

export const priceOf = (name) => {
    for (const cat of Object.values(SHOP)) if (cat.items[name] !== undefined) return cat.items[name]
    return undefined
}

export function applyPurchase(u, item) {
    switch (item) {
        case 'scrollclass': u.class = null; return 'Class-mu direset. Pilih class baru dengan *class*.'
        case 'stonebless': u.buff = 'atk+10%'; return 'Buff *atk+10%* aktif.'
        case 'essencexp': return { exp: 500, text: '+500 EXP.' }
        case 'spiritcore': u.spirit = 'phoenix'; return 'Roh *phoenix* menyertaimu.'
        case 'elixirlife': u.death = false; return 'Status kematian dihapus.'
        default: u.inv.push(item); return ''
    }
}

export const SELL_PRICE = {
    daging: 40, kulit: 40, tulang: 40, gandum: 30, apel: 30,
    armor: 250, ramuan: 60, kunci: 120, fragmen: 50
}
export const sellPrice = (item) => {
    const k = String(item).toLowerCase()
    if (SELL_PRICE[k] !== undefined) return SELL_PRICE[k]
    if (k.startsWith('masakan:')) return 150
    const shop = priceOf(k)
    if (shop !== undefined) return Math.max(10, Math.floor(shop * 0.4))
    return 100
}

export const RECIPES = {
    supikan: { need: [{ match: 'ikan', prefix: true }], free: ['air'], label: 'ikan + air' },
    nasiherba: { need: [{ match: 'gandum' }, { match: 'herba' }], free: [], label: 'nasi (gandum hasil .farm) + herba' }
}

const QUEST_POOL = [
    { item: 'daging', jumlah: 2, coin: 300, exp: 200 },
    { item: 'kulit', jumlah: 2, coin: 320, exp: 200 },
    { item: 'tulang', jumlah: 2, coin: 340, exp: 220 }
]
export const questToday = () => QUEST_POOL[todayKey() % QUEST_POOL.length]

export async function questRun(A) {
    const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg, giveExp } = A
    initRpgUser(sender, pushname)
    const u = rpgDb[sender]
    const q = (u.quest = u.quest && typeof u.quest === 'object' ? u.quest : { dailyDone: false })
    const today = todayKey()
    if (q.day !== today) { q.day = today; q.dailyDone = false }

    const misi = questToday()
    const count = u.inv.filter(i => i === misi.item).length

    if (q.dailyDone) return reply('📜 Kamu sudah menyelesaikan quest harian hari ini!\nDatang lagi besok.')

    if (count < misi.jumlah) {
        return reply(`📜 *Misi Harian:*\n🎯 Kumpulkan ${misi.jumlah} *${misi.item}*\n🎁 Hadiah: ${misi.coin} koin & ${misi.exp} exp\n\nProgress: ${count}/${misi.jumlah}\nDapatkan lewat *hunt*, lalu *claimquest* saat sudah lengkap.`)
    }

    let sisa = misi.jumlah
    u.inv = u.inv.filter(i => {
        if (i === misi.item && sisa > 0) { sisa--; return false }
        return true
    })
    u.coin += misi.coin
    q.dailyDone = true
    saveRpg()
    await giveExp(misi.exp)
    return reply(`🎉 *Quest Harian Selesai!*\n+${misi.coin} 💰\n+${misi.exp} ⭐ EXP\n\nBesok akan ada misi baru!`)
}

export const invCount = (u, name) => u.inv.filter(i => String(i).toLowerCase() === String(name).toLowerCase()).length
export function invTake(u, name, n = 1) {
    let left = n
    u.inv = u.inv.filter(i => {
        if (left > 0 && String(i).toLowerCase() === String(name).toLowerCase()) { left--; return false }
        return true
    })
    return n - left
}
export function invSummary(u) {
    const map = new Map()
    for (const i of u.inv) map.set(i, (map.get(i) || 0) + 1)
    if (Array.isArray(u.inventory)) for (const it of u.inventory) if (it?.nama) map.set(it.nama, (map.get(it.nama) || 0) + (Number(it.jumlah) || 1))
    return [...map.entries()]
}
