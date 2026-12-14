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
import { fiturCfg } from '../../lib/core/global-features.js'
import { saveDB } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {

  const HARI = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu']
  const hariChoices = HARI.map((h) => ({ v: h, t: h[0].toUpperCase() + h.slice(1) }))
  const boolChoices = (yes, no) => [{ v: true, t: yes }, { v: false, t: no }]
  const numChoices = (arr, fmt) => arr.map((n) => ({ v: n, t: fmt(n) }))
  const rp = (n) => (n ? `Rp ${n.toLocaleString('id-ID')}` : 'Gratis')
  const jamFmt = (n) => `${String(n).padStart(2, '0')}:00 WIB`
  const kirimChoices = [{ v: 'owner', t: 'Ke owner' }, { v: 'chat', t: 'Ke chat asal' }]

  const FEATURES = [
      { key: 'marketplace', group: 'fitur', cat: 'Ekonomi & RPG', emoji: '🛒', label: 'Marketplace', desc: 'Jual-beli item antar user (.market .mjual .mbeli)',
          opts: [
              { field: 'pajakPersen', label: '💸 Pajak', choices: numChoices([0, 2, 5, 10], (n) => `${n}%`) },
              { field: 'maxListing', label: '📦 Maks Listing', choices: numChoices([3, 5, 10], (n) => `${n} per user`) },
              { field: 'durasiHari', label: '⏳ Durasi', choices: numChoices([3, 7, 14], (n) => `${n} hari`) }
          ] },
      { key: 'eventshop', group: 'fitur', path: ['eventShop'], cat: 'Ekonomi & RPG', emoji: '🎪', label: 'Shop Event', desc: 'Diskon & barang event (.eventshop .eventbuy). Daftar event diisi lewat kode, bawaannya kosong.', opts: [] },
      { key: 'streak', group: 'fitur', path: ['reward', 'streak'], cat: 'Ekonomi & RPG', emoji: '🔥', label: 'Streak Hadiah', desc: 'Bonus streak untuk .harian dan .mingguan', opts: [] },

      { key: 'clan', group: 'fitur', cat: 'Clan & Sosial', emoji: '🏰', label: 'Clan & War', desc: 'Clan, donasi, dan war antar clan (.clan)',
          opts: [
              { field: 'biayaBuat', label: '💰 Biaya Buat', choices: numChoices([0, 50000, 100000, 250000], rp) },
              { field: 'maxAnggota', label: '👥 Maks Anggota', choices: numChoices([10, 20, 30, 50], (n) => `${n} anggota`) },
              { field: 'wajibGuild', label: '🛡 Wajib Guild', choices: boolChoices('Wajib ikut guild', 'Tidak wajib') }
          ] },
      { key: 'lbmingguan', group: 'fitur', path: ['lbMingguan'], cat: 'Clan & Sosial', emoji: '🥇', label: 'Leaderboard Mingguan', desc: 'Peringkat mingguan + hadiah, diumumkan ke grup',
          opts: [
              { field: 'mode', label: '📊 Mode', choices: [{ v: 'naik', t: 'Kenaikan' }, { v: 'total', t: 'Total' }] },
              { field: 'hariReset', label: '📅 Hari Reset', choices: hariChoices },
              { field: 'jamReset', label: '🕐 Jam Reset', choices: numChoices([18, 20, 21, 22], jamFmt) }
          ] }
  ]

  const BY_KEY = Object.fromEntries(FEATURES.map((f) => [f.key, f]))
  const CATS = [...new Set(FEATURES.map((f) => f.cat))]

  const pathOf = (f) => f.path || [f.key]

  const section = (f) => pathOf(f).reduce((o, k) => o?.[k], fiturCfg()) || {}

  const root = () => {
      if (!global.db) throw new Error('Database belum siap')
      const fitur = (global.db.fitur ||= {})
      const c = (fitur.cfg ||= {})
      c.fitur ||= {}
      return c
  }

  const setVal = (f, field, value) => {
      let node = root()[f.group]
      for (const k of pathOf(f)) node = (node[k] ||= {})
      node[field] = value
      saveDB(global.db)
  }

  const clearFeature = (f) => {
      let node = root()[f.group]
      const p = pathOf(f)
      for (const k of p.slice(0, -1)) { node = node?.[k]; if (!node) return }
      delete node[p[p.length - 1]]
      saveDB(global.db)
  }

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const curIdx = (f, o) => o.choices.findIndex((c) => same(c.v, section(f)[o.field]))
  const curLabel = (f, o) => {
      const i = curIdx(f, o)
      return i >= 0 ? o.choices[i].t : String(section(f)[o.field] ?? '-')
  }
  const isOn = (f) => !!section(f).on

  let handler = async (m, { sock, jid, text, reply, usedPrefix, prefix }) => {
      if (m.fromMe && m.isGroup) return
      const p = usedPrefix ?? prefix ?? '.'
      const args = String(text || '').trim().split(/\s+/).filter(Boolean)
      const id = (s = '') => `${p}setfitur${s ? ' ' + s : ''}`

      const showList = (note = '') => {
          const aktif = FEATURES.filter(isOn).length
          const lines = CATS.map((c) =>
              `*${c}*\n` + FEATURES.filter((f) => f.cat === c).map((f) => `${isOn(f) ? '✅' : '❌'} ${f.emoji} ${f.label}`).join('\n')
          ).join('\n\n')
          const body = `${note ? note + '\n\n' : ''}*[ PENGATURAN FITUR ]*\n\nAktif: ${aktif} dari ${FEATURES.length} fitur\n\n${lines}\n\n_Auto backup database diatur lewat ${p}setbackup._`
          const pilih = CATS.map((c) =>
              `*${c}*\n` + FEATURES.filter((f) => f.cat === c).map((f) => `▢ ${id(f.key)} — ${f.emoji} ${f.label} (${isOn(f) ? 'aktif' : 'mati'})`).join('\n')
          ).join('\n\n')
          return reply(`${body}\n\nKetik perintah di bawah untuk membuka fitur:\n\n${pilih}\n\n▢ ${p}setbackup — 💾 Auto Backup\n▢ ${id('semua off')} — 🔴 Matikan Semua\n▢ ${id('reset')} — ↩️ Reset Semua`)
      }

      const showFeature = (f, note = '') => {
          const s = section(f)
          let body = `${note ? note + '\n\n' : ''}*[ ${f.emoji} ${f.label.toUpperCase()} ]*\n\n${f.desc}\n\nStatus: ${s.on ? '✅ aktif' : '❌ mati'}`
          for (const o of f.opts) body += `\n${o.label}: ${curLabel(f, o)}`

          const aksi = [`▢ ${id(`${f.key} ${s.on ? 'off' : 'on'}`)} — ${s.on ? '⏸ Matikan' : '▶️ Hidupkan'}`]
          for (const o of f.opts) {
              const ci = curIdx(f, o)
              aksi.push(`*${o.label}*`, ...o.choices.map((c, i) => `▢ ${id(`${f.key} set ${o.field} ${i}`)} — ${c.t}${i === ci ? ' (sedang dipakai)' : ''}`))
          }
          aksi.push(`▢ ${id()} — ⬅️ Daftar Fitur`)
          return reply(`${body}\n\n${aksi.join('\n')}`)
      }

      const sub = (args[0] || '').toLowerCase()

      if (!sub || sub === 'status' || sub === 'list') return showList()

      if (sub === 'reset' || (sub === 'semua' && (args[1] || '').toLowerCase() === 'reset')) {
          root(); delete global.db.fitur.cfg; saveDB(global.db)
          return showList('Semua pengaturan dikembalikan ke awal (semua fitur mati) ↩️')
      }

      if (sub === 'semua') {
          const v = (args[1] || '').toLowerCase()
          if (v !== 'off') return reply(`Contoh: *${id('semua off')}* atau *${id('reset')}*`)
          for (const f of FEATURES) setVal(f, 'on', false)
          return showList('Semua fitur dimatikan ❌')
      }

      const f = BY_KEY[sub]
      if (!f) return reply(`Fitur *${sub}* tidak ada. Pilih lewat daftar di *${id()}*.`)

      const act = (args[1] || '').toLowerCase()
      if (!act) return showFeature(f)

      if (act === 'on' || act === 'off') {
          setVal(f, 'on', act === 'on')
          return showFeature(f, `${f.label} ${act === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}`)
      }

      if (act === 'reset') {
          clearFeature(f)
          return showFeature(f, `Pengaturan ${f.label} dikembalikan ke awal ↩️`)
      }

      if (act === 'set') {
          const o = f.opts.find((x) => x.field.toLowerCase() === (args[2] || '').toLowerCase())
          const i = Number(args[3])
          if (!o || !Number.isInteger(i) || !o.choices[i]) return showFeature(f, 'Pilihan tidak valid, gunakan perintah di bawah.')
          setVal(f, o.field, o.choices[i].v)
          return showFeature(f, `${o.label.replace(/^\S+\s/, '')}: ${o.choices[i].t} ✅`)
      }

      return showFeature(f)
  }

  handler.help = ['setfitur']
  handler.tags = ['owner']
  handler.command = ['setfitur', 'aturfitur']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/setfitur", feature)

let handler = (m, ctx) => rbRun("owner/setfitur", m, ctx)

handler.command = ['setfitur', 'aturfitur']
handler.help = ['setfitur']
handler.tags = ['owner']
handler.owner = true

export default handler
