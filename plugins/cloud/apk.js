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

const ghGet = (url, opts = {}) => axios.get(url, {
  headers: { 'user-agent': 'Mozilla/5.0', Accept: 'application/vnd.github+json' },
  timeout: 15000,
  ...opts
})
const ghErrMsg = (e) => e?.response?.data?.message || e?.message || 'Terjadi kesalahan'
const reactTo = async (sock, m, emoji) => {
  try { await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }) } catch {}
}

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      let args = (text || '').trim().split(/\s+/).filter(Boolean)
      const wantArm64 = args.some(a => /^arm64|^64$/i.test(a))
      const wantArm32 = args.some(a => /^arm32|^armeabi|^32$/i.test(a))
      let repoArg = args.find(a => /github\.com\/|^[\w.-]+\/[\w.-]+$/.test(a))
      if (!repoArg) return reply(`❌ *Format salah!*\n\nContoh:\n*${prefix}${command} owner/repo*\n*${prefix}${command} owner/repo arm64*\n*${prefix}${command} https://github.com/owner/repo*`)

      const urlMatch = repoArg.match(/github\.com\/([^\/]+\/[^\/\s?#]+)/)
      if (urlMatch) repoArg = urlMatch[1]
      const [owner, repoRaw] = repoArg.split('/')
      const repo = (repoRaw || '').replace(/\.git$/, '')
      if (!owner || !repo) return reply(`❌ Format salah!\n\nContoh:\n*${prefix}${command}*\n*${prefix}${command} arm64*\n*${prefix}${command} owner/repo*`)

      await reactTo(sock, m, '⏳')
      try {
          const { data: rel } = await ghGet(`https://api.github.com/repos/${owner}/${repo}/releases/latest`)
          const apks = (rel.assets || []).filter(a => /\.apk$/i.test(a.name))
          if (!apks.length) return reply(`❌ Release *${rel.tag_name}* di *${owner}/${repo}* tidak punya file APK.`)

          const pick =
              (wantArm64 && apks.find(a => /arm64/i.test(a.name))) ||
              (wantArm32 && apks.find(a => /armeabi|arm32/i.test(a.name))) ||
              apks.find(a => !/arm64|armeabi/i.test(a.name)) ||
              apks[0]

          const file = await ghGet(pick.browser_download_url, {
              responseType: 'arraybuffer', timeout: 180000, maxContentLength: 300 * 1024 * 1024, maxBodyLength: 300 * 1024 * 1024
          })
          const buffer = Buffer.from(file.data)
          if (!buffer || buffer.length < 1024) throw new Error('File APK kosong')

          const caption =
              `📱 *DOWNLOAD APK*\n\n` +
              `• *Repo:* ${owner}/${repo}\n` +
              `• *Versi:* ${rel.tag_name}\n` +
              `• *File:* ${pick.name}\n` +
              `• *Ukuran:* ${(buffer.length / (1024 * 1024)).toFixed(2)} MB\n\n` +
              `Aktifkan "Install dari sumber tidak dikenal" lalu buka file ini.`

          await sock.sendMessage(m.chat, {
              document: buffer,
              fileName: pick.name,
              mimetype: 'application/vnd.android.package-archive',
              caption
          }, { quoted: m })
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[APK ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          if (e?.response?.status === 404) return reply(`❌ Release terbaru *${owner}/${repo}* belum ada, atau repo private.`)
          return reply(`❌ Gagal mengambil APK: ${ghErrMsg(e)}`)
      }
  }

  handler.command = ['apk', 'getapk']
  handler.help = ['apk']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/apk", feature)

let handler = (m, ctx) => rbRun("cloud/apk", m, ctx)

handler.command = ['apk', 'getapk']
handler.help = ['apk']
handler.tags = ['cloud']

export default handler
