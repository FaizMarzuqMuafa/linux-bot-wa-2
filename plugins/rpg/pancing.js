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
    name: 'pancing',
    alias: ['memancing'],
    category: 'rpg',
    description: 'Memancing ikan langka pakai umpan, jual hasilnya',
    usage: '.pancing [emas] | .pancing beli [emas] [jumlah] | .pancing tas | .pancing jual',
    example: '.pancing',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  }

  const COOLDOWN = 45 * 1000
  const HARGA_UMPAN = { umpan: 50, umpanemas: 500 }
  const NAMA_UMPAN = { umpan: '🪱 Umpan Biasa', umpanemas: '✨ Umpan Emas' }

  // rarity: 0 biasa, 1 langka, 2 epik, 3 legendaris
  const IKAN = [
    { key: 'ikan_sampah', nama: '🥾 Sepatu Bekas', weight: 6, harga: 5, rarity: 0 },
    { key: 'ikan_lele', nama: '🐟 Ikan Lele', weight: 28, harga: 70, rarity: 0 },
    { key: 'ikan_nila', nama: '🐟 Ikan Nila', weight: 20, harga: 90, rarity: 0 },
    { key: 'ikan_bawal', nama: '🐠 Ikan Bawal', weight: 15, harga: 130, rarity: 0 },
    { key: 'ikan_kakap', nama: '🐠 Ikan Kakap', weight: 12, harga: 250, rarity: 0 },
    { key: 'ikan_salmon', nama: '🍣 Salmon', weight: 9, harga: 450, rarity: 1 },
    { key: 'ikan_tuna', nama: '🐟 Tuna Sirip Biru', weight: 6, harga: 900, rarity: 1 },
    { key: 'ikan_hiu', nama: '🦈 Hiu Kecil', weight: 3, harga: 2500, rarity: 2 },
    { key: 'ikan_arwana', nama: '🐉 Arwana Emas', weight: 1, harga: 8000, rarity: 3 },
  ]
  const RARITY_LABEL = ['', '⭐ Langka', '💜 Epik', '🔥 Legendaris']

  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a

  const fmtTime = (ms) => {
    const s = Math.ceil(ms / 1000)
    return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}d` : `${s} detik`
  }

  const pickFish = (emas) => {
    const list = IKAN.map((f) => ({ ...f, w: f.rarity >= 1 && emas ? f.weight * 3 : f.weight }))
    const total = list.reduce((s, x) => s + x.w, 0)
    let r = Math.random() * total
    for (const f of list) {
      r -= f.w
      if (r < 0) return f
    }
    return list[0]
  }

  async function handler(m, { sock }) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    const p = m.prefix || '.'

    if (!user.inventory) user.inventory = {}
    if (!user.rpg) user.rpg = {}
    if (!user.cooldowns) user.cooldowns = {}

    const args = (m.args || []).map((x) => String(x).toLowerCase())
    const sub = args[0]

    // ---- beli umpan
    if (sub === 'beli') {
      let jenis = 'umpan'
      let rest = args.slice(1)
      if (rest[0] === 'emas') { jenis = 'umpanemas'; rest = rest.slice(1) }
      else if (rest[0] === 'biasa') rest = rest.slice(1)
      const jumlah = Math.min(Math.max(parseInt(rest[0]) || 1, 1), 100)
      const total = HARGA_UMPAN[jenis] * jumlah
      if ((user.koin || 0) < total) {
        throw `💸 Koin kamu kurang kak. Butuh *${total.toLocaleString()}* untuk ${jumlah}x ${NAMA_UMPAN[jenis]}.`
      }
      user.koin -= total
      user.inventory[jenis] = (user.inventory[jenis] || 0) + jumlah
      db.save()
      return m.reply(`🛒 Berhasil beli *${jumlah}x ${NAMA_UMPAN[jenis]}* seharga *${total.toLocaleString()}* koin.\n\nSekarang mancing: \`${p}pancing${jenis === 'umpanemas' ? ' emas' : ''}\``)
    }

    // ---- lihat tas ikan
    if (sub === 'tas') {
      const stat = user.rpg.pancingStat || { total: 0, rekor: null }
      let txt = `🎒 *TAS PANCING*\n\n`
      txt += `${NAMA_UMPAN.umpan}: *${user.inventory.umpan || 0}*\n`
      txt += `${NAMA_UMPAN.umpanemas}: *${user.inventory.umpanemas || 0}*\n\n`
      let ada = false
      let nilai = 0
      for (const f of IKAN) {
        const q = user.inventory[f.key] || 0
        if (q > 0) {
          ada = true
          nilai += q * f.harga
          txt += `${f.nama}: *${q}* (@${f.harga.toLocaleString()})\n`
        }
      }
      if (!ada) txt += `_Belum ada ikan di tas._\n`
      else txt += `\n💰 Perkiraan nilai jual: *${nilai.toLocaleString()}* koin\nJual semua: \`${p}pancing jual\`\n`
      txt += `\n🎣 Total tangkapan: ${stat.total}`
      if (stat.rekor) txt += `\n🏆 Tangkapan terbaik: ${stat.rekor}`
      return m.reply(txt)
    }

    // ---- jual semua ikan
    if (sub === 'jual') {
      let total = 0
      let jumlah = 0
      const baris = []
      for (const f of IKAN) {
        const q = user.inventory[f.key] || 0
        if (q > 0) {
          total += q * f.harga
          jumlah += q
          baris.push(`${f.nama} x${q} = ${(q * f.harga).toLocaleString()}`)
          delete user.inventory[f.key]
        }
      }
      if (jumlah === 0) throw `🎣 Tas kamu kosong kak, belum ada ikan untuk dijual.`
      user.koin = (user.koin || 0) + total
      db.save()
      return m.reply(`💰 *IKAN TERJUAL*\n\n${baris.join('\n')}\n\nTotal: *+${total.toLocaleString()}* koin`)
    }

    // ---- bantuan
    if (sub === 'help' || sub === 'menu') {
      return m.reply(
        `🎣 *PANCING LANGKA*\n\n` +
        `${p}pancing → mancing pakai umpan biasa\n` +
        `${p}pancing emas → pakai umpan emas (peluang ikan langka x3)\n` +
        `${p}pancing beli [emas] [jumlah] → beli umpan\n` +
        `${p}pancing tas → lihat umpan dan ikan\n` +
        `${p}pancing jual → jual semua ikan\n\n` +
        `Harga: umpan biasa ${HARGA_UMPAN.umpan} koin, umpan emas ${HARGA_UMPAN.umpanemas} koin.\n` +
        `Cooldown ${COOLDOWN / 1000} detik.`
      )
    }

    // ---- mancing
    const emas = sub === 'emas'
    const jenis = emas ? 'umpanemas' : 'umpan'

    const sisa = (user.cooldowns.pancing || 0) + COOLDOWN - Date.now()
    if (sisa > 0) throw `⏳ Kail masih basah kak, tunggu *${fmtTime(sisa)}* lagi.`

    if ((user.inventory[jenis] || 0) < 1) {
      throw `🪱 Kamu tidak punya ${NAMA_UMPAN[jenis]}.\nBeli dulu: \`${p}pancing beli${emas ? ' emas' : ''} 5\``
    }

    user.inventory[jenis]--
    if (user.inventory[jenis] <= 0) delete user.inventory[jenis]
    user.cooldowns.pancing = Date.now()

    await m.react('🎣')
    await m.reply('🎣 Kamu melempar kail ke air...')
    await new Promise((r) => setTimeout(r, 2500))
    await m.reply('🌊 Kailnya bergoyang, sepertinya ada yang menyambar...')
    await new Promise((r) => setTimeout(r, 2500))

    const ikan = pickFish(emas)
    user.inventory[ikan.key] = (user.inventory[ikan.key] || 0) + 1

    const stat = user.rpg.pancingStat || { total: 0, rekor: null, rekorHarga: 0 }
    stat.total++
    if (ikan.harga > (stat.rekorHarga || 0)) {
      stat.rekorHarga = ikan.harga
      stat.rekor = ikan.nama
    }
    user.rpg.pancingStat = stat

    const exp = ikan.rarity === 0 ? rand(5, 12) : ikan.rarity === 1 ? rand(20, 40) : ikan.rarity === 2 ? rand(60, 100) : rand(150, 250)
    await addExpWithLevelCheck(sock, m, db, user, exp)
    db.save()

    let txt = `🎣 *HASIL PANCINGAN*\n\n`
    txt += `Dapat: *${ikan.nama}*\n`
    if (RARITY_LABEL[ikan.rarity]) txt += `Rarity: ${RARITY_LABEL[ikan.rarity]}\n`
    txt += `💰 Nilai jual: *${ikan.harga.toLocaleString()}* koin\n`
    txt += `✨ EXP: *+${exp}*\n`
    txt += `\nSisa umpan: ${user.inventory[jenis] || 0}`
    if (ikan.rarity >= 2) txt += `\n\n> _IKAN LANGKA BANGET KAK!_ 🔥`

    await m.react(ikan.rarity >= 1 ? '🏆' : '✅')
    return m.reply(txt)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister('rpg/pancing', feature)

let handler = (m, ctx) => rbRun('rpg/pancing', m, ctx)

handler.command = ['pancing', 'memancing']
handler.help = ['pancing']
handler.tags = ['rpg']
handler.description = 'Memancing ikan langka pakai umpan, jual hasilnya'
handler.example = '.pancing'

export default handler
