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

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { rpgPlugin, getDatabase, addExpWithLevelCheck } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'gali',
    alias: ['menggali'],
    category: 'rpg',
    description: 'Gali tanah untuk cari harta karun dan peti langka',
    usage: '.gali',
    example: '.gali',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 1,
    isEnabled: true,
  }

  const COOLDOWN = 60 * 1000
  const STAMINA_COST = 10
  const PITY_LIMIT = 25

  const NAMA = {
    wood: '🪵 Kayu',
    iron: '⛓️ Besi',
    herb: '🌿 Herbal',
    gold: '🪙 Emas',
    diamond: '💎 Berlian',
    woodenchest: '📦 Wooden Chest',
    ironchest: '🗃️ Iron Chest',
    goldchest: '🎁 Gold Chest',
    diamondchest: '💎 Diamond Chest',
    mysterybox: '🎲 Mystery Box',
  }

  const CHEST_ROLL = [
    { key: 'woodenchest', weight: 60 },
    { key: 'ironchest', weight: 25 },
    { key: 'goldchest', weight: 10 },
    { key: 'diamondchest', weight: 4 },
    { key: 'mysterybox', weight: 1 },
  ]

  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a

  const weighted = (list) => {
    const total = list.reduce((s, x) => s + x.weight, 0)
    let r = Math.random() * total
    for (const x of list) {
      r -= x.weight
      if (r < 0) return x
    }
    return list[list.length - 1]
  }

  const fmtTime = (ms) => {
    const s = Math.ceil(ms / 1000)
    return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}d` : `${s} detik`
  }

  async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)

    if (!user.inventory) user.inventory = {}
    if (!user.rpg) user.rpg = {}
    if (!user.cooldowns) user.cooldowns = {}

    const now = Date.now()
    const sisa = (user.cooldowns.gali || 0) + COOLDOWN - now
    if (sisa > 0) throw `⏳ Tanganmu masih pegal kak, istirahat dulu *${fmtTime(sisa)}* lagi.`

    const stamina = Number(user.stamina)
    if (Number.isFinite(stamina)) {
      if (stamina < STAMINA_COST) throw `😮‍💨 Stamina kamu kurang (butuh ${STAMINA_COST}). Isi dulu dengan makan.`
      user.stamina = stamina - STAMINA_COST
    }

    user.cooldowns.gali = now

    const stat = user.rpg.galiStat || { total: 0, pity: 0, peti: 0 }
    stat.total++
    stat.pity++

    await m.react('⛏️')
    await m.reply('⛏️ Kamu mulai menggali tanah...')
    await new Promise((r) => setTimeout(r, 2000))

    const got = {}
    const add = (k, q) => { got[k] = (got[k] || 0) + q }

    const roll = Math.random() * 100
    let zonk = false

    if (roll < 8) {
      zonk = true
    } else if (roll < 60) {
      const k = ['wood', 'iron', 'herb'][rand(0, 2)]
      add(k, k === 'wood' ? rand(2, 6) : rand(1, 4))
    } else if (roll < 88) {
      add('gold', rand(1, 2))
    } else {
      add('diamond', 1)
    }

    let chest = null
    if (Math.random() < 0.12 || stat.pity >= PITY_LIMIT) {
      chest = weighted(CHEST_ROLL).key
      add(chest, 1)
      stat.pity = 0
      stat.peti++
    }

    for (const [k, q] of Object.entries(got)) {
      user.inventory[k] = (user.inventory[k] || 0) + q
    }

    const koin = rand(20, 150)
    const exp = rand(8, 25)
    user.koin = (user.koin || 0) + koin
    user.rpg.galiStat = stat

    await addExpWithLevelCheck(sock, m, db, user, exp)
    db.save()

    let txt = `⛏️ *HASIL GALIAN* ⛏️\n\n`
    if (zonk) txt += `Cuma dapat tanah dan batu kerikil... 😅\n`
    for (const [k, q] of Object.entries(got)) {
      txt += `${NAMA[k] || k}: *+${q}*\n`
    }
    txt += `💰 Koin: *+${koin.toLocaleString()}*\n`
    txt += `✨ EXP: *+${exp}*\n`

    if (chest) {
      txt += `\n🎉 *Kamu menemukan peti!* Buka dengan \`${m.prefix || '.'}treasure ${chest}\``
      if (chest === 'diamondchest' || chest === 'mysterybox') txt += `\n> _HOKI PARAH KAK!_ 🔥`
    }
    txt += `${chest ? '\n\n' : '\n'}_Total galian: ${stat.total}x • Peti ditemukan: ${stat.peti}_`

    await m.react(chest ? '🎁' : '✅')
    return m.reply(txt)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister('rpg/gali', feature)

let handler = (m, ctx) => rbRun('rpg/gali', m, ctx)

handler.command = ['gali', 'menggali']
handler.help = ['gali']
handler.tags = ['rpg']
handler.description = 'Gali tanah untuk cari harta karun dan peti langka'
handler.example = '.gali'

export default handler
