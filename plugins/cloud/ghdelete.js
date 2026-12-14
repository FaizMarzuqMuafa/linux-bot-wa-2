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
      if (!args[0]) return reply(`❌ *Format salah!*\n\nContoh: *${prefix}${command} nama-repo ya*`)

      const repoName = args[0].replace(/^https?:\/\/github\.com\//i, '').replace(/^[^\/]+\//, '').replace(/\/$/, '')
      if (!/^(ya|yes|y)$/i.test(args[1] || '')) {
          return reply(`⚠️ Menghapus repo *${repoName}* tidak bisa dibatalkan.\nKetik: *${prefix}${command} ${repoName} ya*`)
      }

      await reactTo(sock, m, '⏳')
      try {
          const { data: user } = await axios.get('https://api.github.com/user', { headers: ghHeaders(), timeout: 15000 })
          await axios.delete(`https://api.github.com/repos/${user.login}/${repoName}`, { headers: ghHeaders(), timeout: 20000 })
          await reactTo(sock, m, '✅')
          return reply(`🗑️ *REPOSITORI BERHASIL DIHAPUS*\n\nRepositori *${user.login}/${repoName}* telah dihapus permanen dari akun GitHub.`)
      } catch (e) {
          console.error('[GHDELETE ERROR]', e?.response?.data || e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(`❌ Gagal menghapus repositori GitHub!\nReason: ${ghErrMsg(e)}`)
      }
  }

  handler.command = ['ghdelete']
  handler.help = ['ghdelete <nama-repo> ya']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/ghdelete", feature)

let handler = (m, ctx) => rbRun("cloud/ghdelete", m, ctx)

handler.command = ['ghdelete']
handler.help = ['ghdelete <nama-repo> ya']
handler.tags = ['cloud']

export default handler
