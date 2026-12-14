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
import { store } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text }) => {
      const k = store()
      const id = String(text || '').trim().toUpperCase()
      const d = k.menfess[id]
      if (!d) return m.reply('ID menfess tidak ditemukan.')
      const w = (t) => new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
      const log = (d.log || [{ by: 'a', t: d.t, pesan: d.pesan }]).map((x) => `[${w(x.t)}] ${x.by === 'a' ? 'Pengirim' : 'Penerima'}: ${x.pesan}`).join('\n')
      return m.reply(`🍰 *MENFESS ${id}*\n\nDari : ${d.from.split('@')[0]}\nKe   : ${d.to.split('@')[0]}\nWaktu: ${w(d.t)}\nStatus: ${d.tutup ? 'ditarik' : 'aktif'}${d.dilapor ? ' · dilaporkan' : ''}${d.terungkap ? ' · identitas diungkap' : ''}\n\n${log}`)
  }

  handler.help = ['cekmenfess ID']
  handler.tags = ['menfess']
  handler.command = ['cekmenfess']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/cekmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/cekmenfess", m, ctx)

handler.command = ['cekmenfess']
handler.help = ['cekmenfess ID']
handler.tags = ['menfess']
handler.owner = true

export default handler
