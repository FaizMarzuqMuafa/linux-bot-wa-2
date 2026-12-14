/**
 * Kaguya Multi Device — WhatsApp & Tele Bot
 *
 * Library      : whiskeysockets baileys
 * Type         : Plugins | ESM Modules
 * Plugin       : owner/colong (ambil media / teks story WA)
 * Original     : PutraMods Officall (Support By Vyn Group)
 * Adapted for  : Kaguya MD (YannRzy Tech)
 */

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'

const STATUS_JID = 'status@broadcast'
const MEDIA_TYPES = new Set(['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'])

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, prefix, reply }) => {
      const q = m.quoted
      const react = (emoji) => sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => {})

      if (!q || q.chat !== STATUS_JID) {
          return reply(`*▢ COLONG STORY*\nReply story WhatsApp yang ingin dicolong.\n\n${prefix}colong (reply story)\n${prefix}svsw (reply story)`)
      }

      try {
          const mtype = q.mtype
          const caption = String(q.caption || q.text || '').trim()
          const opts = { quoted: m }

          if (MEDIA_TYPES.has(mtype) || q.mimetype) {
              if (typeof q.download !== 'function') throw new Error('Media story tidak bisa diunduh.')
              const buffer = await q.download()
              if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Media story kosong atau tidak dapat diunduh.')

              const kind = String(mtype || '').replace(/Message$/i, '').toLowerCase()
              let payload
              if (kind === 'image') payload = { image: buffer, ...(caption ? { caption } : {}) }
              else if (kind === 'video') payload = { video: buffer, ...(caption ? { caption } : {}), ...(q.gifPlayback ? { gifPlayback: true } : {}) }
              else if (kind === 'audio') payload = { audio: buffer, mimetype: q.mimetype || 'audio/mpeg', ptt: !!q.ptt }
              else if (kind === 'sticker') payload = { sticker: buffer }
              else payload = { document: buffer, mimetype: q.mimetype || 'application/octet-stream', fileName: q.fileName || 'story', ...(caption ? { caption } : {}) }

              await sock.sendMessage(m.chat, payload, opts)
          } else {
              if (!caption) throw new Error('Story tidak berisi teks yang dapat disalin.')
              await sock.sendMessage(m.chat, { text: caption }, opts)
          }
          await react('✅')
      } catch (e) {
          console.error('✗ Error colong status:', e)
          await react('❌')
          return reply(`✗ Gagal mencolong story.\n${e?.message || ''}`.trim())
      }
  }

  handler.command = ['colong', 'svsw']
  handler.help = ['colong (reply story WA)']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/colong", feature)

let handler = (m, ctx) => rbRun("owner/colong", m, ctx)

handler.command = ['colong', 'svsw']
handler.help = ['colong (reply story WA)']
handler.tags = ['owner']
handler.owner = true

export default handler
