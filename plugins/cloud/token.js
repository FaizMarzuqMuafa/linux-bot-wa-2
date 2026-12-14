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
import { ghGet, ghNoToken, ghToken } from '../../lib/security/access-control.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, prefix, reply }) => {
      if (!ghToken()) return reply(ghNoToken(prefix))

      await reactTo(sock, m, '⏳')
      try {
          const { data: user } = await ghGet('https://api.github.com/user')
          const { data: rate } = await ghGet('https://api.github.com/rate_limit')
          const core = rate.resources.core
          const resetAt = new Date(core.reset * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

          await sock.sendMessage(m.chat, { image: user.avatar_url, caption: `${`🔑 *GITHUB AUTHENTICATED TOKEN INFO*\n\n` +
                  `👤 *Token Owner:* ${user.name || user.login} (@${user.login})\n` +
                  `📧 *Email:* ${user.email || '-'}\n` +
                  `📦 *Public Repos:* ${user.public_repos}\n` +
                  `🔒 *Private Repos:* ${user.total_private_repos || 0}\n` +
                  `👥 *Followers:* ${user.followers} | *Following:* ${user.following}\n\n` +
                  `📊 *API RATE LIMIT:*\n` +
                  `• Limit: *${core.limit} req/jam*\n` +
                  `• Sisa: *${core.remaining} req*\n` +
                  `• Reset: *${resetAt}*`}\n\n🔗 🌐 Buka Profil GitHub: ${user.html_url}\n▢ ${prefix}ghrepos ${user.login} — 📦 Lihat Repositories\n\n_${global.namebot || 'Bot'} • GitHub Token_` }, { quoted: m })
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHTOKEN ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(`❌ Token GitHub invalid atau kadaluarsa!\nError: ${e?.response?.data?.message || e?.message || 'Unauthorized'}`)
      }
  }

  handler.command = ['token']
  handler.help = ['token']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/token", feature)

let handler = (m, ctx) => rbRun("cloud/token", m, ctx)

handler.command = ['token']
handler.help = ['token']
handler.tags = ['cloud']

export default handler
