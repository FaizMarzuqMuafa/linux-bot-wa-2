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
import { rpgPlugin, getDatabase, rpgDb, initRpgUser, saveRpg } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'gachax',
    alias: ['gsenjata', 'gpeti', 'ggelar', 'gharian', 'gtukar'],
    category: 'rpg',
    description: 'Gacha RPG: senjata, peti, gelar, pity, 10x, harian gratis, fragment, tiket',
    usage: '.gachax',
    example: '.gachax senjata 10',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  }

  // ---------- KONFIGURASI ----------
  const PITY_LIMIT = 50
  const DISKON_10X = 9 // bayar 9x untuk 10 pull
  const TIKET = 'gachaticket'

  const BANNER = {
    senjata: { nama: '⚔️ Gacha Senjata', harga: 1000, pity: true },
    peti: { nama: '📦 Gacha Peti', harga: 500, pity: false },
    gelar: { nama: '🏷️ Gacha Gelar', harga: 1500, pity: true },
  }

  const RATE = { N: 50, R: 33, SR: 14, SSR: 3 }
  const RAR = { N: '⬜ N', R: '🟦 R', SR: '🟪 SR', SSR: '🟨 SSR' }
  const FRAG_DAPAT = { N: 5, R: 15, SR: 40, SSR: 100 }
  const FRAG_TUKAR = { N: 30, R: 80, SR: 200, SSR: 500 }
  const FRAG_TIKET = 50
  const FRAG_PETI = 150
  const ATK = { N: [5, 12], R: [13, 25], SR: [26, 45], SSR: [46, 80] }

  const SENJATA = {
    N: ['Pedang Kayu', 'Belati Karat', 'Busur Latih', 'Tongkat Ranting', 'Kapak Tumpul'],
    R: ['Pedang Besi', 'Busur Hutan', 'Tombak Prajurit', 'Belati Bayangan', 'Kapak Baja'],
    SR: ['Pedang Petir', 'Tongkat Es Abadi', 'Busur Angin', 'Tombak Naga Kecil'],
    SSR: ['Pedang Kaguya', 'Tongkat Bulan', 'Busur Cahaya Dewa', 'Kapak Raja Iblis'],
  }

  const GELAR = {
    N: ['Petualang Baru', 'Pemburu Slime', 'Tukang Gali', 'Anak Warteg'],
    R: ['Penakluk Dungeon', 'Raja Pancing', 'Pedagang Licik', 'Jagoan Arena'],
    SR: ['Pemburu Naga', 'Bangsawan Kaguya', 'Bayangan Malam'],
    SSR: ['Dewa Gacha', 'Legenda Kaguya', 'Penguasa Semesta'],
  }

  const PETI = [
    { key: 'woodenchest', nama: '📦 Wooden Chest', weight: 55 },
    { key: 'ironchest', nama: '🗃️ Iron Chest', weight: 27 },
    { key: 'goldchest', nama: '🎁 Gold Chest', weight: 12 },
    { key: 'diamondchest', nama: '💎 Diamond Chest', weight: 5 },
    { key: 'mysterybox', nama: '🎲 Mystery Box', weight: 1 },
  ]

  // ---------- HELPER ----------
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  const fmt = (n) => Number(n || 0).toLocaleString('id-ID')

  const weighted = (list, w) => {
    const total = list.reduce((s, x) => s + w(x), 0)
    let r = Math.random() * total
    for (const x of list) {
      r -= w(x)
      if (r < 0) return x
    }
    return list[list.length - 1]
  }

  const rollRar = (minSR) => {
    const keys = minSR ? ['SR', 'SSR'] : ['N', 'R', 'SR', 'SSR']
    return weighted(keys, (k) => RATE[k])
  }

  const wibDay = (offsetDay = 0) => new Date(Date.now() + 7 * 3600 * 1000 - offsetDay * 86400 * 1000).toISOString().slice(0, 10)

  const getG = (user) => {
    let g = user.rpg.gachax
    if (!g || typeof g !== 'object') g = {}
    g.pity ||= {}
    g.total ||= {}
    g.frag = Number(g.frag) || 0
    g.weapons ||= {}
    g.titles ||= []
    g.title ||= ''
    g.daily ||= { day: '', streak: 0 }
    user.rpg.gachax = g
    return g
  }

  const tiket = (user) => Number(user.inventory[TIKET]) || 0

  // ---------- INTI GACHA ----------
  const pullOne = (g, bn, minSR, ctx) => {
    const b = BANNER[bn]
    g.total[bn] = (g.total[bn] || 0) + 1

    if (bn === 'peti') {
      const c = weighted(PETI, (x) => x.weight)
      ctx.user.inventory[c.key] = (ctx.user.inventory[c.key] || 0) + 1
      return { rar: c.key === 'mysterybox' ? 'SSR' : c.key === 'diamondchest' ? 'SR' : c.key === 'goldchest' ? 'R' : 'N', nama: c.nama, baru: true, frag: 0 }
    }

    g.pity[bn] = (g.pity[bn] || 0) + 1
    let rar = b.pity && g.pity[bn] >= PITY_LIMIT ? 'SSR' : rollRar(minSR)
    if (rar === 'SSR') g.pity[bn] = 0

    if (bn === 'senjata') {
      const nama = pick(SENJATA[rar])
      if (g.weapons[nama]) {
        g.frag += FRAG_DAPAT[rar]
        return { rar, nama, baru: false, frag: FRAG_DAPAT[rar] }
      }
      const atk = rand(...ATK[rar])
      g.weapons[nama] = { rar, atk }
      initRpgUser(ctx.sender, ctx.pushName)
      rpgDb[ctx.sender].inv.push(nama)
      return { rar, nama, baru: true, frag: 0, atk }
    }

    // gelar
    const nama = pick(GELAR[rar])
    if (g.titles.includes(nama)) {
      g.frag += FRAG_DAPAT[rar]
      return { rar, nama, baru: false, frag: FRAG_DAPAT[rar] }
    }
    g.titles.push(nama)
    return { rar, nama, baru: true, frag: 0 }
  }

  const bayar = (user, bn, jumlah, pakaiTiket) => {
    const b = BANNER[bn]
    if (pakaiTiket) {
      if (tiket(user) < jumlah) throw `🎫 Tiket gacha kamu kurang. Punya *${tiket(user)}*, butuh *${jumlah}*.`
      user.inventory[TIKET] = tiket(user) - jumlah
      return `${jumlah} tiket`
    }
    const biaya = b.harga * (jumlah === 10 ? DISKON_10X : jumlah)
    if ((user.koin || 0) < biaya) throw `💸 Koin kurang kak. Butuh *${fmt(biaya)}*, kamu punya *${fmt(user.koin)}*.`
    user.koin -= biaya
    return `${fmt(biaya)} koin`
  }

  const hasilTeks = (bn, hasil, g, p) => {
    const b = BANNER[bn]
    let txt = `${b.nama}\n\n`
    const urut = [...hasil].sort((a, c) => ['N', 'R', 'SR', 'SSR'].indexOf(c.rar) - ['N', 'R', 'SR', 'SSR'].indexOf(a.rar))

    if (hasil.length === 1) {
      const h = hasil[0]
      txt += `${RAR[h.rar]} *${h.nama}*\n`
      if (h.atk) txt += `⚔️ ATK: *${h.atk}*\n`
      if (!h.baru && h.frag) txt += `♻️ Dobel! Jadi *+${h.frag}* fragment\n`
    } else {
      for (const h of urut) {
        txt += `${RAR[h.rar]} ${h.nama}${h.atk ? ` (ATK ${h.atk})` : ''}${!h.baru && h.frag ? ` → +${h.frag} frag` : ''}\n`
      }
    }

    if (bn === 'senjata' || bn === 'gelar') {
      const ada = hasil.filter((h) => h.rar === 'SSR').length
      if (ada) txt += `\n🔥 *SSR! SELAMAT KAK!* 🔥\n`
      txt += `\n🎯 Pity: *${g.pity[bn] || 0}/${PITY_LIMIT}* (SSR pasti di ${PITY_LIMIT})`
    }
    if (bn === 'senjata' && hasil.some((h) => h.baru)) txt += `\n🧰 Senjata baru masuk inventory, pakai: \`${p}equip <nama senjata>\``
    if (bn === 'peti' && hasil.some((h) => h.rar !== 'N')) txt += `\n🎁 Buka peti: \`${p}treasure <nama peti>\``
    return txt
  }

  async function handler(m, ctx) {
    const db = getDatabase()
    const user = db.getUser(m.sender)
    const p = m.prefix || '.'

    if (!user.inventory) user.inventory = {}
    if (!user.rpg) user.rpg = {}
    const g = getG(user)

    const ALIAS = { gsenjata: 'senjata', gpeti: 'peti', ggelar: 'gelar', gharian: 'harian', gtukar: 'tukar' }
    const cmd = String(ctx.command || '').toLowerCase()
    const args = (m.args || ctx.args || []).map((x) => String(x).toLowerCase())
    if (ALIAS[cmd]) args.unshift(ALIAS[cmd])
    const sub = args[0] || 'menu'
    const sender = m.sender
    const pushName = m.pushName
    const c = { user, sender, pushName }

    // ---- MENU ----
    if (sub === 'menu' || sub === 'help') {
      return m.reply(
        `🎰 *GACHA RPG*\n\n` +
        `${BANNER.senjata.nama} — ${fmt(BANNER.senjata.harga)}/pull\n` +
        `${BANNER.peti.nama} — ${fmt(BANNER.peti.harga)}/pull\n` +
        `${BANNER.gelar.nama} — ${fmt(BANNER.gelar.harga)}/pull\n` +
        `Paket 10x bayar ${DISKON_10X}x (senjata dan gelar: min. 1 item SR ke atas).\n\n` +
        `*Perintah*\n` +
        `${p}gachax senjata [10] → tarik senjata\n` +
        `${p}gachax peti [10] → tarik peti\n` +
        `${p}gachax gelar [10] → tarik gelar\n` +
        `Tambah kata *tiket* di akhir untuk bayar pakai tiket.\n` +
        `${p}gachax harian [senjata|peti|gelar] → 1x gratis per hari\n` +
        `${p}gachax tukar → tukar fragment\n` +
        `${p}gachax status → pity, fragment, tiket, koleksi\n` +
        `${p}gachax pakaigelar <nomor/nama> → pasang gelar\n\n` +
        `Rate: N ${RATE.N}% • R ${RATE.R}% • SR ${RATE.SR}% • SSR ${RATE.SSR}%\n` +
        `Pity: SSR pasti di pull ke-${PITY_LIMIT} (senjata dan gelar).\n` +
        `Item dobel jadi fragment.`
      )
    }

    // ---- STATUS ----
    if (sub === 'status' || sub === 'tas') {
      let txt = `🎰 *STATUS GACHA*\n\n`
      txt += `🎫 Tiket: *${tiket(user)}*\n♻️ Fragment: *${g.frag}*\n`
      txt += `🎯 Pity senjata: *${g.pity.senjata || 0}/${PITY_LIMIT}*\n🎯 Pity gelar: *${g.pity.gelar || 0}/${PITY_LIMIT}*\n`
      const w = Object.entries(g.weapons)
      txt += `\n⚔️ *Senjata (${w.length})*\n`
      txt += w.length ? w.sort((a, b) => b[1].atk - a[1].atk).map(([n, v]) => `${RAR[v.rar]} ${n} (ATK ${v.atk})`).join('\n') : '_Belum ada_'
      txt += `\n\n🏷️ *Gelar (${g.titles.length})*${g.title ? ` — dipakai: ${g.title}` : ''}\n`
      txt += g.titles.length ? g.titles.map((n, i) => `${i + 1}. ${n}`).join('\n') : '_Belum ada_'
      return m.reply(txt)
    }

    // ---- PASANG GELAR ----
    if (sub === 'pakaigelar') {
      const q = args.slice(1).join(' ')
      if (!q) throw `Ketik \`${p}gachax pakaigelar <nomor atau nama>\`. Lihat nomor di \`${p}gachax status\`.`
      const idx = /^\d+$/.test(q) ? parseInt(q) - 1 : g.titles.findIndex((t) => t.toLowerCase() === q)
      const nama = g.titles[idx]
      if (!nama) throw `Gelar tidak ditemukan di koleksimu.`
      g.title = nama
      user.rpg.title = nama
      db.save()
      return m.reply(`🏷️ Gelar *${nama}* sekarang kamu pakai!`)
    }

    // ---- TUKAR FRAGMENT ----
    if (sub === 'tukar') {
      const q = args.slice(1).join(' ')

      if (!q) {
        return m.reply(
          `♻️ *TUKAR FRAGMENT* (kamu punya *${g.frag}*)\n\n` +
          `🎫 \`${p}gachax tukar tiket\` — ${FRAG_TIKET} frag\n` +
          `💎 \`${p}gachax tukar peti\` — ${FRAG_PETI} frag (Diamond Chest)\n` +
          `⚔️ \`${p}gachax tukar senjata\` — lihat daftar senjata\n` +
          `🏷️ \`${p}gachax tukar gelar\` — lihat daftar gelar\n\n` +
          `Harga item pilihan: N ${FRAG_TUKAR.N} • R ${FRAG_TUKAR.R} • SR ${FRAG_TUKAR.SR} • SSR ${FRAG_TUKAR.SSR}`
        )
      }

      if (q === 'senjata' || q === 'gelar') {
        const pool = q === 'senjata' ? SENJATA : GELAR
        const punya = (n) => (q === 'senjata' ? !!g.weapons[n] : g.titles.includes(n))
        let txt = `♻️ *DAFTAR ${q.toUpperCase()}* (fragment kamu: ${g.frag})\n\n`
        for (const r of ['SSR', 'SR', 'R', 'N']) {
          txt += `${RAR[r]} — ${FRAG_TUKAR[r]} frag\n`
          txt += pool[r].map((n) => `• ${n}${punya(n) ? ' ✅' : ''}`).join('\n') + '\n\n'
        }
        txt += `Tukar: \`${p}gachax tukar <nama>\``
        return m.reply(txt)
      }

      if (q === 'tiket') {
        if (g.frag < FRAG_TIKET) throw `♻️ Fragment kurang. Butuh *${FRAG_TIKET}*, kamu punya *${g.frag}*.`
        g.frag -= FRAG_TIKET
        user.inventory[TIKET] = tiket(user) + 1
        db.save()
        return m.reply(`🎫 Berhasil tukar *1 tiket gacha*.\nSisa fragment: *${g.frag}* • Tiket: *${tiket(user)}*`)
      }

      if (q === 'peti') {
        if (g.frag < FRAG_PETI) throw `♻️ Fragment kurang. Butuh *${FRAG_PETI}*, kamu punya *${g.frag}*.`
        g.frag -= FRAG_PETI
        user.inventory.diamondchest = (user.inventory.diamondchest || 0) + 1
        db.save()
        return m.reply(`💎 Berhasil tukar *Diamond Chest*.\nSisa fragment: *${g.frag}*\nBuka: \`${p}treasure diamondchest\``)
      }

      // tukar item tertentu
      let found = null
      for (const [tipe, pool] of [['senjata', SENJATA], ['gelar', GELAR]]) {
        for (const r of Object.keys(pool)) {
          for (const n of pool[r]) {
            if (n.toLowerCase() === q) found = { tipe, r, n }
          }
        }
      }
      if (!found) throw `Item *${q}* tidak ditemukan. Cek daftar: \`${p}gachax tukar senjata\` atau \`${p}gachax tukar gelar\`.`
      const biaya = FRAG_TUKAR[found.r]
      if (found.tipe === 'senjata' ? g.weapons[found.n] : g.titles.includes(found.n)) throw `Kamu sudah punya *${found.n}*.`
      if (g.frag < biaya) throw `♻️ Fragment kurang. Butuh *${biaya}*, kamu punya *${g.frag}*.`
      g.frag -= biaya
      if (found.tipe === 'senjata') {
        const atk = rand(...ATK[found.r])
        g.weapons[found.n] = { rar: found.r, atk }
        initRpgUser(sender, pushName)
        rpgDb[sender].inv.push(found.n)
        saveRpg()
      } else {
        g.titles.push(found.n)
      }
      db.save()
      return m.reply(`✅ Berhasil tukar ${RAR[found.r]} *${found.n}* (-${biaya} frag).\nSisa fragment: *${g.frag}*`)
    }

    // ---- HARIAN GRATIS ----
    if (sub === 'harian') {
      const bn = Object.hasOwn(BANNER, args[1]) ? args[1] : 'senjata'
      const hari = wibDay()
      if (g.daily.day === hari) throw `🎁 Gacha gratis hari ini sudah kamu ambil. Reset jam 00.00 WIB.`
      g.daily.streak = g.daily.day === wibDay(1) ? g.daily.streak + 1 : 1
      g.daily.day = hari

      const hasil = [pullOne(g, bn, false, c)]
      let txt = hasilTeks(bn, hasil, g, p)
      txt = `🎁 *GACHA HARIAN GRATIS*\n\n` + txt
      txt += `\n\n🔥 Streak: *${g.daily.streak}* hari`
      if (g.daily.streak % 7 === 0) {
        user.inventory[TIKET] = tiket(user) + 1
        txt += `\n🎫 Bonus streak 7 hari: *+1 tiket gacha!*`
      } else {
        txt += ` (bonus tiket di hari ke-${Math.ceil(g.daily.streak / 7) * 7})`
      }
      saveRpg()
      db.save()
      return m.reply(txt)
    }

    // ---- TARIK GACHA ----
    if (Object.hasOwn(BANNER, sub)) {
      const rest = args.slice(1)
      const jumlah = rest.some((x) => x === '10' || x === 'x10') ? 10 : 1
      const pakaiTiket = rest.includes('tiket')
      const bayarDengan = bayar(user, sub, jumlah, pakaiTiket)

      const hasil = []
      for (let i = 0; i < jumlah; i++) {
        const last = i === jumlah - 1
        const perluGaransi = jumlah === 10 && last && sub !== 'peti' && !hasil.some((h) => h.rar === 'SR' || h.rar === 'SSR')
        hasil.push(pullOne(g, sub, perluGaransi, c))
      }

      let txt = hasilTeks(sub, hasil, g, p)
      const fragDapat = hasil.reduce((s, h) => s + (h.frag || 0), 0)
      if (fragDapat) txt += `\n♻️ Fragment: *+${fragDapat}* (total ${g.frag})`
      txt += `\n\n💳 Bayar: ${bayarDengan}`
      saveRpg()
      db.save()
      return m.reply(txt)
    }

    throw `Perintah tidak dikenal. Ketik \`${p}gachax\` untuk melihat menu.`
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister('rpg/gachax', feature)

let handler = (m, ctx) => rbRun('rpg/gachax', m, ctx)

handler.command = ['gachax', 'gsenjata', 'gpeti', 'ggelar', 'gharian', 'gtukar']
handler.help = ['gachax']
handler.tags = ['rpg']
handler.description = 'Gacha RPG: senjata, peti, gelar, pity, 10x, harian gratis, fragment, tiket'
handler.example = '.gachax senjata 10'

export default handler
