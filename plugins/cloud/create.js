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
import { ghHeaders, ghErrMsg, ghNoToken, ghToken } from '../../lib/security/access-control.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      if (!ghToken()) return reply(ghNoToken(prefix))

      const args = String(text || '').trim().split(/\s+/).filter(Boolean)
      if (!args[0]) return reply(`❌ *Format salah!*\n\nContoh: *${prefix}${command} my-new-bot public*\natau *${prefix}${command} my-secret-project private*`)

      const repoName = args[0].replace(/[^a-zA-Z0-9._-]/g, '')
      if (!repoName) return reply('❌ Nama repo tidak valid.')
      const isPrivate = (args[1] || '').toLowerCase() === 'private'

      await reactTo(sock, m, '⏳')
      try {
          const { data } = await axios.post('https://api.github.com/user/repos', {
              name: repoName,
              description: `Repository created via ${global.namebot || 'WhatsApp Bot'}`,
              private: isPrivate,
              auto_init: true
          }, { headers: ghHeaders(true), timeout: 20000 })

          await sock.sendMessage(m.chat, { text: `${`✅ *REPOSITORI GITHUB BERHASIL DIBUAT!*\n\n` +
                  `• *Nama Repo:* ${data.name}\n` +
                  `• *Full Name:* ${data.full_name}\n` +
                  `• *Tipe:* ${data.private ? '🔒 Private' : '🌐 Public'}\n` +
                  `• *Default Branch:* ${data.default_branch}\n` +
                  `• *Clone URL:* ${data.clone_url}\n` +
                  `• *Web URL:* ${data.html_url}`}\n\n🔗 🌐 Buka Repository: ${data.html_url}\n▢ ${prefix}ghclone ${data.full_name} — 📦 Download ZIP\n\n_${global.namebot || 'Bot'} • GitHub API Manager_` }, { quoted: m })
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHCREATE ERROR]', e?.response?.data || e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(`❌ Gagal membuat repositori GitHub!\nReason: ${ghErrMsg(e)}`)
      }
  }

  handler.command = ['create']
  handler.help = ['ghcreate <nama> [public|private]']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/create", feature)

let handler = (m, ctx) => rbRun("cloud/create", m, ctx)

handler.command = ['create']
handler.help = ['ghcreate <nama> [public|private]']
handler.tags = ['cloud']

export default handler
