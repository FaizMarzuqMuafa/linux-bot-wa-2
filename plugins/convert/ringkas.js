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
import { runApiTool } from '../../lib/services/scraper.js'
import { pickMedia, reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  const gptSpec = {
      name: 'gpt',
      title: 'GPT', path: 'ai/gpt', kind: 'text', plain: true, timeout: 60000,
      fields: [{ key: 'text', label: 'teks', req: true, rest: true }], quoted: true, example: 'Apa itu JavaScript?'
  }
  const ocrSpec = {
      name: 'ocr', title: 'OCR (Gambar ke Teks)', path: 'tools/ocr', kind: 'text', image: ['url'], fields: [] }

  const CHUNK = 1200
  const MAX_CHUNKS = 4
  const ask = async (prompt, prefix) => {
      const r = await runApiTool(gptSpec, { rawArgs: prompt, prefix })
      if (r.usage || !r.text) throw new Error('AI tidak memberi jawaban')
      return String(r.text).trim()
  }

  let handler = async (m, { sock, text, prefix, command, reply }) => {
      let input = String(text || '').trim() || String(m.quoted?.text || '').trim()
      const media = pickMedia(m)

      try {
  if (!input && media && /image/i.test(media.mime || '')) {
      await reactTo(sock, m, '⏳')
      const r = await runApiTool(ocrSpec, { hasImage: true, getImage: () => media.download(), prefix })
      if (r.usage || !r.text) return reply('Teks di gambar tidak terbaca.')
      input = String(r.text).trim()
  }
          if (!input) return reply(`Kirim teks panjang, reply pesan, atau reply foto berisi teks.\nContoh: ${prefix}${command} <teks panjang>`)
          if (input.length < 200) return reply('Teksnya sudah cukup pendek, tidak perlu diringkas.')

          await reactTo(sock, m, '⏳')
          const chunks = []
          for (let i = 0; i < input.length && chunks.length < MAX_CHUNKS; i += CHUNK) chunks.push(input.slice(i, i + CHUNK))
          const cut = input.length > CHUNK * MAX_CHUNKS

          let summary
          if (chunks.length === 1) {
              summary = await ask(`Ringkas teks berikut dalam bahasa Indonesia dengan maksimal 5 poin singkat:\n\n${chunks[0]}`, prefix)
          } else {
              const parts = []
              for (const c of chunks) parts.push(await ask(`Ringkas bagian teks berikut dalam bahasa Indonesia secara padat:\n\n${c}`, prefix))
              summary = await ask(`Gabungkan ringkasan berikut menjadi satu ringkasan utuh dalam bahasa Indonesia, maksimal 6 poin:\n\n${parts.join('\n\n')}`, prefix)
          }

          await reactTo(sock, m, '✅')
          return reply(`*▢ RINGKASAN*\n\n${summary}${cut ? `\n\n_Hanya ${CHUNK * MAX_CHUNKS} karakter pertama yang diringkas._` : ''}`)
      } catch (e) {
          console.error('[RINGKAS]', e?.message || e)
          await reactTo(sock, m, '❌')
          return reply('Gagal meringkas. API AI mungkin sedang down, coba lagi nanti.')
      }
  }

  handler.command = ['ringkas']
  handler.help = ['ringkas <teks>']
  handler.tags = ['convert']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/ringkas", feature)

let handler = (m, ctx) => rbRun("convert/ringkas", m, ctx)

handler.command = ['ringkas']
handler.help = ['ringkas <teks>']
handler.tags = ['convert']
handler.limit = true

export default handler
