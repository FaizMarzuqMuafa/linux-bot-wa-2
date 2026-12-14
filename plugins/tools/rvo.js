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
import { viewOnceGet, viewOnceStatus } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const SUPPORTED = ['imageMessage', 'videoMessage', 'audioMessage']

  let handler = async (m, { sock, jid, prefix, command, reply }) => {
      const q = m.quoted

      if (!q) {
          return reply(`reply pesan sekali lihat dengan *${prefix || '.'}${command}*`)
      }

      const saved = await viewOnceGet(q.id).catch(() => null)
      const mtype = saved?.meta.mtype || q.mtype

      const NOT_SAVED =
          'media sekali lihat itu tidak ada di simpanan bot.\n\n' +
          'Bot hanya menyimpan media sekali lihat yang masuk saat bot online, selama 2 jam, ' +
          'dan WhatsApp menghapus filenya dari server begitu dibuka (status "Dibuka"). ' +
          `Minta pengirim kirim ulang, jangan dibuka dulu, lalu langsung reply dengan *${prefix || '.'}${command}*.`

      if (!saved) {
          const st = viewOnceStatus(q.id)
          const diag = '\n\n_diagnosa: ' + (st ? `bot ${st}` : 'bot tidak pernah menerima pesan sekali lihat dengan id ini (masuk sebelum bot nyala / bukan pesan sekali lihat / tidak sampai ke bot)') + '_'
          console.log(`[RVO] tidak ada simpanan untuk ${q.id} (isMedia=${q.isMedia}, mtype=${q.mtype}, viewOnce=${!!q.viewOnce})`)
          if (!q.isMedia) {
              return reply((q.mtype && SUPPORTED.includes(q.mtype) ? NOT_SAVED : 'yang di-reply bukan media, atau ' + NOT_SAVED) + diag)
          }
          if (!q.viewOnce) return reply('yang di-reply bukan pesan sekali lihat.')
      }

      if (!SUPPORTED.includes(mtype)) {
          return reply('format media tidak didukung.')
      }

      let err = null
      const media = saved?.buf || await q.download().catch(e => { err = e; return null })

      if (!saved && !media?.length && q.raw) {
          try {
              const { normalizeMessageContent } = await import('@whiskeysockets/baileys')
              const norm = normalizeMessageContent(q.raw) || q.raw
              const node = norm?.[mtype]
              if (node && (node.url || node.directPath) && node.mediaKey) {
                  const clone = structuredClone(norm)
                  delete clone[mtype].viewOnce
                  await sock.relayMessage(jid, clone, {})
                  return
              }
          } catch (e) {
              console.error('[RVO] relay cadangan gagal:', e?.message || e)
          }
      }

      if (!media?.length) {
          console.error('[RVO] gagal mengunduh:', err?.message || err)
          const why = String(err?.message || '')
          if (/\b(404|410)\b|not found|gone|expired|no valid media url|directpath/i.test(why)) {
              return reply(
                  'gagal: media sekali lihat itu sudah dihapus dari server WhatsApp (biasanya karena sudah dibuka) ' +
                  'dan bot tidak menyimpannya saat masuk.\n\n' +
                  `Bot hanya menyimpan media sekali lihat yang masuk saat bot online, selama 2 jam. ` +
                  `Minta pengirim kirim ulang, lalu langsung reply dengan *${prefix || '.'}${command}*.` +
                  `\n\n_diagnosa: ${viewOnceStatus(q.id) ? `bot ${viewOnceStatus(q.id)}` : 'bot tidak pernah menerima pesan ini'} | error: ${why.slice(0, 80)}_`
              )
          }
          const st2 = viewOnceStatus(q.id)
          return reply(`gagal mengunduh media, coba lagi.\n\n_diagnosa: ${st2 ? `bot ${st2}` : 'bot tidak pernah menerima pesan ini'}${why ? ` | error: ${why.slice(0, 120)}` : ''}_`)
      }

      const caption = saved?.meta.caption || q.caption || ''
      const mimetype = saved?.meta.mimetype || q.mimetype
      const ptt = saved ? saved.meta.ptt : !!q.ptt

      try {
          if (mtype === 'imageMessage') {
              await sock.sendMessage(
                  jid,
                  { image: media, caption },
                  { quoted: m }
              )
          } else if (mtype === 'videoMessage') {
              await sock.sendMessage(
                  jid,
                  { video: media, caption, mimetype: mimetype || 'video/mp4' },
                  { quoted: m }
              )
          } else {
              await sock.sendMessage(
                  jid,
                  {
                      audio: media,
                      mimetype: mimetype || 'audio/ogg; codecs=opus',
                      ptt
                  },
                  { quoted: m }
              )
          }
      } catch (e) {
          console.error('[RVO]', e)
          reply(`gagal mengirim media.\n\n${e.message}`)
      }
  }

  handler.command = ['rvo', 'dwm']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/rvo", feature)

let handler = (m, ctx) => rbRun("tools/rvo", m, ctx)

handler.command = ['rvo', 'dwm']
handler.tags = ['tools']

export default handler
