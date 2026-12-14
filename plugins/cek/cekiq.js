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


const feature = async ({ rbG, rbLib }) => {


  function hashString(str) {
      let h = 2166136261
      for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i)
          h = Math.imul(h, 16777619)
      }
      return h >>> 0
  }

  const getIQ = (number) => 40 + (hashString(String(number || '0')) % 141)

  function getTitle(iq) {
      if (iq < 50) return '🧠 Cacing Darat (Sangat Bodoh)'
      if (iq < 70) return '🤡 Bodoh'
      if (iq < 85) return '🥴 Di Bawah Rata-rata'
      if (iq < 100) return '😐 Rata-rata'
      if (iq < 115) return '🙂 Di Atas Rata-rata'
      if (iq < 130) return '😎 Pintar'
      if (iq < 145) return '🤓 Jenius'
      return '👑 Jenius Luar Biasa'
  }

  function resolveTarget(m, text) {
      if (m.mentionedJid?.length) {
          const jid = m.mentionedJid[0]
          const num = String(jid).split('@')[0].replace(/\D/g, '')
          return { number: num, name: `@${num}`, mentions: [jid] }
      }
      if (m.quoted?.sender) {
          const jid = m.quoted.sender
          const num = String(jid).split('@')[0].replace(/\D/g, '')
          return { number: num, name: `@${num}`, mentions: [jid] }
      }
      const cleaned = String(text || '').replace(/\D/g, '')
      if (cleaned) return { number: cleaned, name: cleaned, mentions: [] }
      const self = String(m.sender || '').split('@')[0].replace(/\D/g, '')
      return { number: self, name: 'Kamu', mentions: [m.sender] }
  }

  let handler = async (m, { sock, text, reply }) => {
      const t = resolveTarget(m, text)
      if (!t.number) return reply('Target tidak valid.')

      const iq = getIQ(t.number)
      const out =
          `🧠 *CEK IQ*\n\n` +
          `👤 Target : ${t.name}\n` +
          `📱 Nomor  : ${t.number}\n` +
          `📊 IQ     : *${iq}*\n` +
          `🏷️ Title  : ${getTitle(iq)}`

      return sock.sendMessage(m.chat, { text: out, mentions: t.mentions }, { quoted: m })
  }

  handler.command = ['cekiq']
  handler.help = ['cekiq [@tag/nomor]']
  handler.tags = ['cek']

  handler.native = true
  return handler
}

rbRegister("cek/cekiq", feature)

let handler = (m, ctx) => rbRun("cek/cekiq", m, ctx)

handler.command = ['cekiq']
handler.help = ['cekiq [@tag/nomor]']
handler.tags = ['cek']

export default handler
