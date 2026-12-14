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
import os from 'os'
import path from 'path'
import { spawn } from 'child_process'
import { isType, mediaNode } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const MEDIA_TYPES = ['videoMessage', 'audioMessage', 'documentMessage']
  const MAX_SIZE = 100 * 1024 * 1024

  function convertToMp3(input, output) {
      return new Promise((resolve, reject) => {
          const ff = spawn('ffmpeg', [
              '-y',
              '-v', 'error',
              '-i', input,
              '-vn',
              '-c:a', 'libmp3lame',
              '-b:a', '128k',
              '-ac', '2',
              '-ar', '44100',
              output
          ])

          let err = ''

          ff.stderr.on('data', d => {
              err += d
          })

          ff.on('error', reject)

          ff.on('close', code => {
              if (code === 0 && fs.existsSync(output) && fs.statSync(output).size) {
                  resolve()
              } else {
                  reject(new Error(err.trim() || `ffmpeg exit ${code}`))
              }
          })
      })
  }

  let handler = async (m, { sock, jid, reply, example }) => {
      const type = MEDIA_TYPES.find(t => isType(m, t))

      if (!type) {
          return example('(kirim/reply video yang mau dijadikan mp3)')
      }

      const media = mediaNode(m, type)
      const loading = await reply('Sedang mengonversi ke mp3...')

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const inFile = path.join(os.tmpdir(), `tomp3-${id}.input`)
      const outFile = path.join(os.tmpdir(), `tomp3-${id}.mp3`)

      try {
          const buffer = await media.download()

          if (!buffer?.length) {
              throw new Error('Gagal mengunduh media.')
          }

          if (buffer.length > MAX_SIZE) {
              throw new Error('Ukuran file terlalu besar (maks 100 MB).')
          }

          fs.writeFileSync(inFile, buffer)

          await convertToMp3(inFile, outFile)

          await sock.sendMessage(
              jid,
              {
                  audio: fs.readFileSync(outFile),
                  mimetype: 'audio/mpeg',
                  ptt: false
              },
              { quoted: m }
          )

          await sock.sendMessage(jid, { text: 'Berhasil dikonversi ke mp3.', edit: loading.key })
      } catch (e) {
          console.error('[TOMP3]', e)

          await sock.sendMessage(jid, { text: `Gagal: ${e.message}`, edit: loading.key })
      } finally {
          for (const f of [inFile, outFile]) {
              try {
                  fs.unlinkSync(f)
              } catch {}
          }
      }
  }

  handler.command = ['tomp3']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/tomp3", feature)

let handler = (m, ctx) => rbRun("convert/tomp3", m, ctx)

handler.command = ['tomp3']
handler.tags = ['convert']

export default handler
