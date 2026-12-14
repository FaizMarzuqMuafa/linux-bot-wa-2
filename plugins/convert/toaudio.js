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
*
* Fitur        : Ambil audio dari Audio Sticker (reply stiker bersuara -> dikirim balik sebagai audio/VN)

**/

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { reactTo } from '../../lib/utils/file.js'
import { lookupAudioSticker, lookupAudioStickerById } from '../../lib/utils/audio-sticker-registry.js'

const feature = async ({ rbG, rbLib }) => {
  const { downloadContentFromMessage } = await import('@whiskeysockets/baileys')

  // ---------- unwrap pesan bersarang (ephemeral/viewonce/edited/dll) ----------
  function unwrapContainer(raw) {
    let cur = raw || {}
    for (let i = 0; i < 6 && cur; i++) {
      const next =
        cur.ephemeralMessage?.message ||
        cur.viewOnceMessage?.message ||
        cur.viewOnceMessageV2?.message ||
        cur.viewOnceMessageV2Extension?.message ||
        cur.documentWithCaptionMessage?.message ||
        cur.editedMessage?.message ||
        cur.audioStickerMessage?.message
      if (!next) break
      cur = next
    }
    return cur || {}
  }

  // ---------- deteksi stiker (biasa / bersuara) dari m.quoted Kaguya ----------
  function detectStickerNode(q) {
    if (!q) return null
    const container = unwrapContainer(q.raw?.message || q.raw || q.message || q.fakeObj?.message || {})
    const mtype = String(q.mtype || q.type || '')
    const mime = String(q.mimetype || q.msg?.mimetype || '').toLowerCase()

    const stickerObj =
      container.stickerMessage ||
      container.audioStickerMessage?.message?.stickerMessage ||
      (/stickerMessage/i.test(mtype) || /webp/.test(mime)
        ? (q.msg && typeof q.msg === 'object' ? q.msg : q)
        : null)

    if (!stickerObj && !/stickerMessage|audioStickerMessage/i.test(mtype)) return null

    const audioObj =
      container.audioStickerMessage?.message?.stickerMessage?.audioMessage ||
      container.stickerMessage?.audioMessage ||
      stickerObj?.audioMessage ||
      null

    return { node: q, stickerObj, audioObj }
  }

  async function downloadFromMediaObj(mediaObj, dlType) {
    if (!mediaObj || !(mediaObj.mediaKey || mediaObj.directPath || mediaObj.url)) return null
    try {
      const stream = await downloadContentFromMessage(mediaObj, dlType)
      const chunks = []
      for await (const chunk of stream) chunks.push(chunk)
      const buf = Buffer.concat(chunks)
      return buf.length ? buf : null
    } catch {
      return null
    }
  }

  let handler = async (m, { sock, reply }) => {
      const stickerInfo = detectStickerNode(m.quoted)

      if (!stickerInfo) {
          return reply(
              '🔊 *AMBIL AUDIO DARI STIKER*\n\n' +
              'Reply *audio sticker* (stiker yang ada suaranya) dengan perintah ini, nanti audionya dikirim balik sebagai pesan suara.'
          )
      }

      await reactTo(sock, m, '🕕')

      try {
          // audio: langsung dari stiker -> fallback registry (kunci id pesan / fileSha256)
          const audioObj =
              stickerInfo.audioObj ||
              lookupAudioStickerById(stickerInfo.node?.id) ||
              lookupAudioSticker(stickerInfo.stickerObj)

          const audioBuf = audioObj ? await downloadFromMediaObj(audioObj, 'audio') : null

          if (!audioBuf?.length) {
              await reactTo(sock, m, '❌')
              return reply(
                  '❌ Stiker ini tidak punya suara yang bisa diambil.\n' +
                  '> Pastikan yang di-reply benar-benar *audio sticker* (stiker bersuara), bukan stiker biasa.'
              )
          }

          await sock.sendMessage(
              m.chat,
              {
                  audio: audioBuf,
                  mimetype: audioObj.mimetype || 'audio/ogg; codecs=opus',
                  ptt: true,
                  seconds: Number(audioObj.seconds) || undefined
              },
              { quoted: m }
          )

          await reactTo(sock, m, '✅')
      } catch (err) {
          console.error('[TOAUDIO]', err)
          await reactTo(sock, m, '❌')
          return reply(`❌ Gagal mengambil audio dari stiker.\n> _${String(err?.message || 'Terjadi kesalahan.')}_`)
      }
  }

  handler.command = ['toaudio', 'ambilaudio', 'extractaudio']
  handler.help = ['toaudio (reply audio sticker)']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/toaudio", feature)

let handler = (m, ctx) => rbRun("convert/toaudio", m, ctx)

handler.command = ['toaudio', 'ambilaudio', 'extractaudio']
handler.help = ['toaudio (reply audio sticker)']
handler.tags = ['convert']

export default handler
