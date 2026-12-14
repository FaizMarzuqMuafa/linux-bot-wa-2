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
import { toPN } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const MAX = 10
  const num = (jid) => String(jid || '').split('@')[0]

  async function fetchPP(sock, jid) {
      const tries = [jid]
      try { const pn = await toPN(sock, jid); if (pn && pn !== jid) tries.push(pn) } catch {}
      for (const j of tries) {
          try {
              const url = await sock.profilePictureUrl(j, 'image')
              if (!url) continue
              const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
              if (!res.ok) continue
              return Buffer.from(await res.arrayBuffer())
          } catch {}
      }
      return null
  }

  // nomor di teks -> JID. Contoh: 6283139882434, +62 831-3988-2434, 083139882434, 83139882434
  function jidsFromText(text) {
      const toJid = (raw) => {
          let d = String(raw).replace(/\D/g, '')
          if (d.startsWith('0')) d = '62' + d.slice(1)
          else if (d.startsWith('8')) d = '62' + d
          return d.length >= 8 && d.length <= 15 ? `${d}@s.whatsapp.net` : null
      }
      const t = String(text || '').trim()
      if (!t) return []
      let jids = t.split(/[,;\s]+/).map(toJid).filter(Boolean)
      if (!jids.length) { const one = toJid(t); if (one) jids = [one] } // nomor yang ditulis pakai spasi
      return jids
  }

  let handler = async (m, { sock, reply, text, prefix, usedPrefix, command }) => {
      const chat = m.chat
      const p = usedPrefix ?? prefix ?? '.'
      let targets = [...(m.mentionedJid || [])]
      if (!targets.length) targets.push(...jidsFromText(text))     // .getpp 628xxxx
      if (!targets.length && m.quoted?.sender) targets.push(m.quoted.sender)
      if (!targets.length) {
          // ada teks tapi bukan nomor -> jangan diam-diam ambil foto pengirim
          if (String(text || '').trim()) {
              return reply(`❌ Nomor tidak valid.\n\nContoh:\n• ${p}${command || 'getpp'} 6283139882434\n• ${p}${command || 'getpp'} @user\n• reply pesan lalu ${p}${command || 'getpp'}`)
          }
          targets.push(m.sender)
      }
      targets = [...new Set(targets)]

      const over = targets.length > MAX
      if (over) targets = targets.slice(0, MAX)

      const results = await Promise.all(targets.map(async (jid) => ({ jid, buf: await fetchPP(sock, jid) })))
      const ok = results.filter(r => r.buf)
      const fail = results.filter(r => !r.buf)

      if (!ok.length) {
          return reply(`❌ Tidak ada foto profil yang bisa diambil (kosong atau disembunyikan):\n${fail.map(f => '• @' + num(f.jid)).join('\n')}`)
      }

      const cap = (r) => `Foto profil @${num(r.jid)}`
      const mentions = ok.map(r => r.jid)

      if (ok.length === 1) {
          await sock.sendMessage(chat, { image: ok[0].buf, caption: cap(ok[0]), mentions }, { quoted: m })
      } else {
          try {
              await sock.sendMessage(chat, {
                  album: ok.map(r => ({ image: r.buf, caption: cap(r), mentions: [r.jid] }))
              }, { quoted: m })
          } catch (e) {
              console.error('[getpp] album gagal, kirim satu-satu:', e?.message || e)
              for (const r of ok) {
                  await sock.sendMessage(chat, { image: r.buf, caption: cap(r), mentions: [r.jid] }, { quoted: m }).catch(() => {})
              }
          }
      }

      const notes = []
      if (fail.length) notes.push(`⚠️ Tanpa foto / disembunyikan: ${fail.map(f => '@' + num(f.jid)).join(', ')}`)
      if (over) notes.push(`ℹ️ Maksimal ${MAX} orang sekali ambil.`)
      if (notes.length) await sock.sendMessage(chat, { text: notes.join('\n'), mentions: fail.map(f => f.jid) }, { quoted: m })
  }

  handler.command = ['getpp']
  handler.help = ['getpp @user1 @user2 ...', 'getpp 628xxxx']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/getpp", feature)

let handler = (m, ctx) => rbRun("tools/getpp", m, ctx)

handler.command = ['getpp']
handler.help = ['getpp @user1 @user2 ...', 'getpp 628xxxx']
handler.tags = ['tools']

export default handler
