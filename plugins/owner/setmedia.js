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
import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'
import { updateConfigValue, applyConfigChanges } from '../../lib/utils/file.js'
import { isType, mediaNode } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const UPLOAD_URL = 'https://cdn.zass.in/upload'

  const TARGETS = {
      setaudiomenu: { key: 'audioMenu', label: 'Audio menu', kind: 'audio' },
      setvideomenu: { key: 'thumb.videoMenu', label: 'Video menu', kind: 'video' },
      setdocmenu: { key: 'thumb.docMenu', label: 'Dokumen menu', kind: 'document' }
  }

  const MSG_TYPE = { audio: 'audioMessage', image: 'imageMessage', video: 'videoMessage', document: 'documentMessage' }
  const KIND_LABEL = { audio: 'audio', image: 'gambar', video: 'video', document: 'dokumen' }

  const isUrl = (s) => /^https?:\/\/\S+$/i.test(String(s || '').trim())

  const getPath = (path) => path.split('.').reduce((o, k) => o?.[k], global)

  function setPath(path, value) {
      const parts = path.split('.')
      const last = parts.pop()
      let obj = global
      for (const p of parts) {
          if (!obj[p] || typeof obj[p] !== 'object') obj[p] = {}
          obj = obj[p]
      }
      obj[last] = value
  }

  function saveConfig(key, value) {
      if (!key.includes('.')) return updateConfigValue(key, value)
      return applyConfigChanges([{ op: 'nested', path: key, value }]).ok
  }

  async function zassUpload(buffer, mime) {
      const detected = await fileTypeFromBuffer(buffer).catch(() => null)
      const ext = detected?.ext || 'bin'
      const form = new FormData()
      form.append('file', buffer, { filename: `file_${Date.now()}.${ext}`, contentType: mime || detected?.mime || 'application/octet-stream' })
      const { data } = await axios.post(UPLOAD_URL, form, {
          headers: form.getHeaders(),
          maxBodyLength: Infinity,
          maxContentLength: Infinity
      })
      if (!data?.success || !data?.url) throw new Error(data?.message || 'Upload gagal')
      return data.url
  }

  function listCurrent() {
      const rows = Object.entries(TARGETS).map(([cmd, t]) => `• *${t.label}*\n  ${(() => { const v = getPath(t.key); return v && typeof v === 'object' ? Object.entries(v).map(([k, u]) => `${k}: ${u}`).join('\\n  ') : (v || '(kosong)') })()}`)
      return `🖼️ *MEDIA MENU SAAT INI*\n\n${rows.join('\n\n')}`
  }

  let handler = async (m, { sock, text = '', command, prefix, reply, example }) => {
      const p = prefix || '.'
      const raw = String(text).trim()

      if (command === 'setmedia' && !raw) {
          return reply(
              `${listCurrent()}\n\n*Cara ubah:*\n` +
              `• ${p}setaudiomenu <url>\n` +
              `• ${p}setvideomenu <url>\n` +
              `• ${p}setdocmenu <url>\n\n` +
              `Bisa juga kirim / reply filenya langsung dengan command tersebut, nanti diunggah otomatis.`
          )
      }

      let cmd = command
      let arg = raw
      if (command === 'setmedia') {
          const [first, ...rest] = raw.split(/\s+/)
          const f = String(first || '').toLowerCase()
          const map = { audio: 'setaudiomenu', video: 'setvideomenu', doc: 'setdocmenu', dokumen: 'setdocmenu' }
          cmd = map[f] || null
          if (!cmd) return reply(`Jenis tidak dikenal: *${first}*.\n\nPilih: audio, video, doc.`)
          arg = rest.join(' ')
      }

      const t = TARGETS[cmd]
      if (!t) return

      let url = ''
      if (isUrl(arg)) {
          url = arg
      } else {
          const type = MSG_TYPE[t.kind]
          if (!isType(m, type)) {
              return reply(`Kirim *link* atau ${KIND_LABEL[t.kind]} (kirim / reply) dengan command *${p}${cmd}*.\n\nSaat ini:\n${getPath(t.key) || '(kosong)'}`)
          }
          const media = mediaNode(m, type)
          const loading = await reply(global.mess?.wait || 'Sedang mengunggah...')
          try {
              const buffer = await media.download()
              if (!buffer?.length) throw new Error('Media kosong / gagal diunduh')
              url = await zassUpload(buffer, media.node?.mimetype)
          } catch (e) {
              console.error(`[${cmd}] upload gagal:`, e.stack || e)
              return sock.sendMessage(m.chat, { text: `Gagal mengunggah: ${e.message}`, edit: loading?.key }).catch(() => reply(`Gagal mengunggah: ${e.message}`))
          }
      }

      const before = getPath(t.key)
      let saved
      if (t.key === 'audioMenu') {
          const list = typeof before === 'string' ? (before ? { audio1: before } : {}) : { ...(before || {}) }
          let i = Object.keys(list).length + 1
          while (list['audio' + i]) i++
          list['audio' + i] = url
          setPath(t.key, list)
          saved = saveConfig(t.key, list)
      } else {
          setPath(t.key, url)
          saved = saveConfig(t.key, url)
      }

      return reply(
          `✅ *${t.label}* diubah.\n\n` +
          `Baru : ${url}\n` +
          (before ? `Lama : ${before}\n` : '') +
          `\n${saved ? 'Tersimpan ke config.js, langsung aktif tanpa restart.' : '⚠️ Aktif sekarang, tapi gagal menulis ke config.js (hilang setelah restart). Cek format config.js.'}`
      )
  }

  handler.help = ['setmedia', 'setaudiomenu <url>', 'setvideomenu <url>', 'setdocmenu <url>']
  handler.tags = ['owner']
  handler.command = ['setmedia', 'setaudiomenu', 'setvideomenu', 'setdocmenu']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/setmedia", feature)

let handler = (m, ctx) => rbRun("owner/setmedia", m, ctx)

handler.command = [
  'setmedia',
  'setaudiomenu',
  'setvideomenu',
  'setdocmenu'
]
handler.help = [
  'setmedia',
  'setaudiomenu <url>',
  'setvideomenu <url>',
  'setdocmenu <url>'
]
handler.tags = ['owner']
handler.owner = true

export default handler
