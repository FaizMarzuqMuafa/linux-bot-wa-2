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
import { adapt } from '../../lib/core/plugin-engine.js'
import { store, menfessCari, menfessAktif } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix, isOwner }) => {
      const k = store()
      const id = String(text || '').trim().toUpperCase().slice(0, 5)
      if (!/^[A-Z0-9]{5}$/.test(id)) return m.reply(`Format: *${usedPrefix}tarikmenfess ID*\nID ada di pesan konfirmasi / *${usedPrefix}outboxmenfess*.`)
      const d = k.menfess[id]
      const t = isOwner ? (d ? { id, d } : null) : menfessCari(k, m.sender, { id })
      if (!t || (!isOwner && t.d.from !== m.sender)) return m.reply('🍅 Menfess itu tidak ditemukan atau bukan kirimanmu.')
      if (t.d.tutup) return m.reply('Menfess itu sudah ditarik.')
      let terhapus = 0
      for (const msgId of t.d.kirim || []) {
          const ok = await conn.sendMessage(t.d.to, { delete: { remoteJid: t.d.to, fromMe: true, id: msgId } }).then(() => true).catch(() => false)
          if (ok) terhapus++
      }
      t.d.tutup = true
      global.db.kaguya = k
      return m.reply(`✅ Menfess #${t.id} ditarik. ${terhapus} pesan dihapus dari chat penerima (kalau sudah terlalu lama, WhatsApp mungkin menolak hapus, tapi menfess tidak bisa dibalas lagi).`)
  }

  handler.help = ['tarikmenfess ID']
  handler.tags = ['menfess']
  handler.command = ['tarikmenfess', 'hapusmenfess']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/tarikmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/tarikmenfess", m, ctx)

handler.command = ['tarikmenfess', 'hapusmenfess']
handler.help = ['tarikmenfess ID']
handler.tags = ['menfess']

export default handler
