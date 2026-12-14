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
import fs from 'fs'
import { getBackupConfig, setBackupConfig, resetBackupConfig, lastBackupAt, buildDbZip, saveLocalBackup, listLocalBackups, resolveBackup, backupPath, deleteLocalBackup, restoreFromZip, dbSizes, fmtSize, wibStamp, BACKUP_DIR, BACKUP_MAX_MB, INTERVAL_MIN, INTERVAL_MAX, KEEP_MAX } from '../../lib/system/db-backup.js'
import { saveDB } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {

  const normalizeNumber = (raw) => String(raw || '').replace(/\D/g, '').replace(/^0/, '62')

  function parseInterval(raw) {
      const m = String(raw || '').trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(m|menit|j|jam|h|hari)?$/)
      if (!m) return null
      const n = Number(m[1].replace(',', '.'))
      const unit = m[2] || 'm'
      const mult = unit.startsWith('j') ? 60 : unit.startsWith('h') ? 1440 : 1
      return Math.round(n * mult)
  }

  const fmtInterval = (min) => {
      if (min % 1440 === 0) return `${min / 1440} hari`
      if (min % 60 === 0) return `${min / 60} jam`
      return `${min} menit`
  }

  const describeTarget = (spec) => {
      if (spec === 'owner') return 'semua owner'
      if (Array.isArray(spec)) return spec.map((j) => String(j).replace(/@.*$/, '')).join(', ') || '-'
      return String(spec)
  }

  let handler = async (m, { sock, jid, sender, text, command, reply, isOwner, usedPrefix, prefix }) => {
      if (m.fromMe && m.isGroup) return
      const p = usedPrefix ?? prefix ?? '.'
      const args = String(text || '').trim().split(/\s+/).filter(Boolean)

      const fileTarget = m.isGroup ? sender : jid
      const sendFile = async (buf, fileName, caption) => {
          await sock.sendMessage(fileTarget, { document: buf, fileName, mimetype: 'application/zip', caption })
          if (m.isGroup) await sock.sendMessage(jid, { text: 'File backup sudah dikirim ke chat pribadi kamu.', mentions: [sender] }, { quoted: m })
      }

      const settingLines = (c) => [
          `▢ ${p}setbackup ${c.on ? 'off' : 'on'} — ${c.on ? '⏸ Matikan Auto Backup' : '▶️ Hidupkan Auto Backup'}`,
          `*⏱ Atur Interval*`,
          ...[15, 30, 60, 180, 360, 720, 1440].map((mnt) => `▢ ${p}setbackup interval ${mnt} — ${fmtInterval(mnt)}${c.intervalMenit === mnt ? ' (sedang dipakai)' : ''}`),
          `▢ ${p}setbackup kirim ini — 📍 Kirim ke Chat Ini`,
          `▢ ${p}setbackup kirim owner — 👤 Kirim ke Owner`,
          `▢ ${p}setbackup lokal ${c.simpanLokal ? 'off' : 'on'} — ${c.simpanLokal ? '🗂 Matikan Salinan Lokal' : '🗂 Hidupkan Salinan Lokal'}`,
          `▢ ${p}backupdb — 💾 Backup Sekarang`,
          `▢ ${p}listbackup — 📋 List Backup`
      ].join('\n')

      const statusText = (c) => {
          const last = lastBackupAt()
          const next = c.on && last ? wibStamp(last + c.intervalMenit * 60000) + ' WIB' : '-'
          const sizes = dbSizes()
          const total = sizes.reduce((a, b) => a + b.size, 0)
          return (
              `*[ BACKUP DATABASE ]*\n\n` +
              `Auto backup  : ${c.on ? '✅ aktif' : '❌ mati'}\n` +
              `Interval     : ${fmtInterval(c.intervalMenit)}\n` +
              `Kirim ke     : ${describeTarget(c.kirimKe)}\n` +
              `Salinan lokal: ${c.simpanLokal ? `✅ simpan ${c.maksLokal} terakhir (${BACKUP_DIR})` : '❌ mati'}\n` +
              `Terakhir     : ${last ? wibStamp(last) + ' WIB' : '-'}\n` +
              `Berikutnya   : ${next}\n\n` +
              `*Database sekarang* (${fmtSize(total)})\n` +
              sizes.map((s) => `• ${s.file} — ${fmtSize(s.size)}`).join('\n') + `\n\n` +
              `Salinan tersimpan: ${listLocalBackups().length}`
          )
      }

      if (command === 'backupdb') {
          await reply('Membuat backup database...')
          let built
          try { built = buildDbZip() } catch (e) { return reply(`Backup gagal: ${e.message}`) }
          if (!built) return reply('Tidak ada file database yang bisa dibackup.')

          const c = getBackupConfig()
          let savedLocal = false
          if (c.simpanLokal) {
              try { saveLocalBackup(built.zip, built.fileName, c.maksLokal); savedLocal = true } catch (e) { console.error('[backupdb] simpan lokal:', e.message) }
          }

          const info = `💾 *BACKUP DATABASE*\n\nWaktu  : ${wibStamp()} WIB\nFile   : ${built.files}\nUkuran : ${built.mb.toFixed(2)} MB`

          if (built.mb > BACKUP_MAX_MB) {
              return reply(`${`${info}\n\nUkuran melebihi batas kirim WhatsApp (${BACKUP_MAX_MB} MB), jadi file tidak dikirim.` +
                  (savedLocal ? `\nSalinan tersimpan di server: *${BACKUP_DIR}/${built.fileName}*` : '\nHidupkan salinan lokal supaya backup tetap tersimpan di server.')}\n\n▢ ${p}listbackup — 📋 List Backup\n▢ ${p}setbackup — ⚙️ Pengaturan`)
          }

          try {
              await sendFile(built.zip, built.fileName, info + (savedLocal ? '\n\nSalinan juga disimpan di server.' : ''))
          } catch (e) {
              return reply(`Backup dibuat tapi gagal dikirim: ${e.message}${savedLocal ? `\nSalinan ada di server: ${BACKUP_DIR}/${built.fileName}` : ''}\n\n▢ ${p}listbackup — 📋 List Backup\n▢ ${p}setbackup — ⚙️ Pengaturan`)
          }
          return reply(`Backup selesai ✅\n\n▢ ${p}listbackup — 📋 List Backup\n▢ ${p}setbackup — ⚙️ Pengaturan`)
      }

      if (command === 'setbackup') {
          const sub = (args[0] || '').toLowerCase()
          let note = ''

          if (!sub || sub === 'status') {
              const c = getBackupConfig()
              return reply(`${statusText(c)}\n\n${settingLines(c)}`)
          }

          if (sub === 'on' || sub === 'off') {
              const turningOn = sub === 'on'
              setBackupConfig({ on: turningOn })
              if (turningOn) {
                  const fitur = (global.db.fitur ||= {})
                  fitur.backupLast = Date.now()
                  saveDB(global.db)
              }
              note = `Auto backup ${turningOn ? 'dihidupkan ✅' : 'dimatikan ❌'}.`
          } else if (sub === 'interval') {
              const mnt = parseInterval(args[1])
              if (!mnt) return reply(`Format interval: *${p}setbackup interval 30* (menit), *6j* (jam), atau *1h* (hari).`)
              if (mnt < INTERVAL_MIN || mnt > INTERVAL_MAX) return reply(`Interval harus antara ${INTERVAL_MIN} menit sampai ${fmtInterval(INTERVAL_MAX)}.`)
              setBackupConfig({ intervalMenit: mnt })
              note = `Interval auto backup: tiap ${fmtInterval(mnt)}.`
          } else if (sub === 'kirim') {
              const targets = args.slice(1)
              if (!targets.length) return reply(`Contoh:\n*${p}setbackup kirim owner*\n*${p}setbackup kirim ini*\n*${p}setbackup kirim 628xxx 628yyy*\n*${p}setbackup kirim 120363xxx@g.us*`)

              let spec
              if (targets.length === 1 && /^owner$/i.test(targets[0])) spec = 'owner'
              else if (targets.length === 1 && /^(ini|here|chat)$/i.test(targets[0])) spec = [m.isGroup ? jid : (sender || jid)]
              else {
                  spec = []
                  for (const t of targets) {
                      if (t.includes('@')) spec.push(t)
                      else {
                          const n = normalizeNumber(t)
                          if (n.length < 8) return reply(`Tujuan tidak valid: ${t}`)
                          spec.push(`${n}@s.whatsapp.net`)
                      }
                  }
              }
              setBackupConfig({ kirimKe: spec })
              note = `Tujuan pengiriman: ${describeTarget(spec)}.`
          } else if (sub === 'lokal') {
              const v = (args[1] || '').toLowerCase()
              if (!['on', 'off'].includes(v)) return reply(`Contoh: *${p}setbackup lokal on* atau *off*`)
              setBackupConfig({ simpanLokal: v === 'on' })
              note = `Salinan lokal ${v === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}.`
          } else if (sub === 'maks') {
              const n = Math.floor(Number(args[1]))
              if (!Number.isFinite(n) || n < 1 || n > KEEP_MAX) return reply(`Contoh: *${p}setbackup maks 10* (1–${KEEP_MAX})`)
              setBackupConfig({ maksLokal: n })
              note = `Salinan lokal yang disimpan: ${n} terakhir.`
          } else if (sub === 'reset') {
              resetBackupConfig()
              note = 'Pengaturan dikembalikan ke config.js.'
          } else {
              return reply(
                  `*Pengaturan backup database*\n\n` +
                  `${p}setbackup — status & pengaturan\n` +
                  `${p}setbackup on|off\n` +
                  `${p}setbackup interval 30 | 6j | 1h\n` +
                  `${p}setbackup kirim owner | ini | 628xxx | <id grup>\n` +
                  `${p}setbackup lokal on|off\n` +
                  `${p}setbackup maks 10\n` +
                  `${p}setbackup reset`
              )
          }

          const c = getBackupConfig()
          return reply(`${note}\n\n${statusText(c)}\n\n${settingLines(c)}`)
      }

      if (command === 'listbackup') {
          const list = listLocalBackups()
          if (!list.length) {
              return reply(`Belum ada salinan backup di server (${BACKUP_DIR}).\n\n▢ ${p}backupdb — 💾 Backup Sekarang\n▢ ${p}setbackup — ⚙️ Pengaturan`)
          }

          const lines = list.map((b, i) => `${i + 1}. ${b.name}\n    ${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}`)
          const top = list.slice(0, 10)
          const pilih = (cmd, label) => `*${label}*\n` + top.map((b, i) => `▢ ${p}${cmd} ${b.name} — ${i + 1}. ${wibStamp(b.mtime)} WIB (${fmtSize(b.size)})`).join('\n')

          return reply(
              `*Salinan backup di server (${list.length})*\n\n${lines.join('\n')}` +
              (list.length > 10 ? `\n\nDaftar perintah hanya menampilkan 10 terbaru. Yang lain: *${p}getbackup <no>*` : '') +
              `\n\n${pilih('getbackup', '📥 Kirim File')}\n\n${pilih('restoredb', '♻️ Restore')}\n\n${pilih('delbackup', '🗑 Hapus')}` +
              `\n\n▢ ${p}backupdb — 💾 Backup Sekarang\n▢ ${p}setbackup — ⚙️ Pengaturan`
          )
      }

      if (['getbackup', 'delbackup', 'restoredb'].includes(command)) {
          if (!args[0]) {
              const list = listLocalBackups()
              if (!list.length) return reply(`Belum ada salinan backup di server (${BACKUP_DIR}).`)
              return reply(`Sebutkan nomor atau nama filenya, contoh: *${p}${command} 1*\nLihat daftar: *${p}listbackup*`)
          }
          const b = resolveBackup(args[0])
          if (!b) return reply(`Backup tidak ditemukan.\n\n▢ ${p}listbackup — 📋 List Backup`)

          if (command === 'getbackup') {
              if (b.size / 1048576 > BACKUP_MAX_MB) return reply(`File ${b.name} berukuran ${fmtSize(b.size)}, melebihi batas kirim WhatsApp (${BACKUP_MAX_MB} MB). Ambil langsung dari folder ${BACKUP_DIR} di server.`)
              try {
                  await sendFile(fs.readFileSync(backupPath(b.name)), b.name, `💾 ${b.name}\n${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}`)
              } catch (e) {
                  return reply(`Gagal mengirim file: ${e.message}`)
              }
              return
          }

          if (command === 'delbackup') {
              deleteLocalBackup(b.name)
              return reply(`Salinan ${b.name} dihapus.\n\n▢ ${p}listbackup — 📋 List Backup`)
          }

          if ((args[1] || '').toLowerCase() !== 'ya') {
              return reply(`${`⚠️ *Restore database*\n\n` +
                  `Sumber : ${b.name}\n${wibStamp(b.mtime)} WIB • ${fmtSize(b.size)}\n\n` +
                  `Data bot sekarang (user, grup, premium, RPG, toko, dst.) akan DIGANTI dengan isi backup ini. ` +
                  `Kondisi sekarang disimpan otomatis dulu sebagai salinan *pre-restore* supaya bisa dibatalkan.\n\n` +
                  `Lanjutkan?`}\n\n▢ ${p}restoredb ${b.name} ya — ✅ Ya, Restore\n▢ ${p}listbackup — ❌ Batal`)
          }

          await reply('Merestore database...')
          try {
              const r = await restoreFromZip(fs.readFileSync(backupPath(b.name)))
              return reply(`${`Restore selesai ✅\n\n` +
                  `File dipulihkan: ${r.files.join(', ')}\n` +
                  `Key data: ${r.keys}${r.media ? `\nMedia: ${r.media}` : ''}\n` +
                  (r.safetyName ? `Kondisi sebelumnya disimpan sebagai *${r.safetyName}*.\n` : '') +
                  `\nRestart bot disarankan supaya semua fitur membaca data hasil restore.`}\n\n▢ ${p}restart — 🔄 Restart Bot\n▢ ${p}listbackup — 📋 List Backup`)
          } catch (e) {
              return reply(`Restore gagal: ${e.message}`)
          }
      }
  }

  handler.help = ['backupdb', 'backupdb setbackup', 'backupdb listbackup', 'backupdb getbackup', 'backupdb delbackup', 'backupdb restoredb']
  handler.tags = ['owner']
  handler.command = ['backupdb', 'delbackup', 'getbackup', 'listbackup', 'restoredb', 'setbackup']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/backupdb", feature)

let handler = (m, ctx) => rbRun("owner/backupdb", m, ctx)

handler.command = ['backupdb', 'delbackup', 'getbackup', 'listbackup', 'restoredb', 'setbackup']
handler.help = [
  'backupdb',
  'backupdb setbackup',
  'backupdb listbackup',
  'backupdb getbackup',
  'backupdb delbackup',
  'backupdb restoredb'
]
handler.tags = ['owner']
handler.owner = true

export default handler
