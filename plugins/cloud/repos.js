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
import { ghGet, ghErrMsg } from '../../lib/security/access-control.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      if (!text) return reply(`❌ *Format salah!*\n\nContoh: *${prefix}${command} torvalds*`)

      const username = text.trim().split(/\s+/)[0].replace('@', '')
      await reactTo(sock, m, '⏳')
      try {
          const { data: repos } = await ghGet(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`)
          if (!repos?.length) {
              await reactTo(sock, m, '❌')
              return reply(`ℹ️ User *@${username}* tidak memiliki repositori publik.`)
          }

          let out = `📦 *REPOSITORI GITHUB: @${username}*\n\nMenampilkan ${repos.length} repositori terbaru:\n\n`
          repos.forEach((r, i) => {
              out += `${i + 1}. *${r.name}*\n` +
                  `   📝 ${r.description || 'Tidak ada deskripsi'}\n` +
                  `   ⭐ ${r.stargazers_count} Stars | 🔀 ${r.forks_count} Forks | 💻 ${r.language || '-'}\n` +
                  `   🔗 ${r.html_url}\n\n`
          })

          await sock.sendMessage(m.chat, { text: `${out.trim()}\n\n▢ ${prefix}ghclone ${repos[0].full_name} — 📦 Download ${repos[0].name}\n\n_Ketik ${prefix}ghclone <owner/repo> untuk download ZIP repo_` }, { quoted: m })
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHREPOS ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          if (e?.response?.status === 404) return reply(`❌ Username GitHub *${username}* tidak ditemukan!`)
          return reply(`❌ Gagal mengambil daftar repositori: ${ghErrMsg(e)}`)
      }
  }

  handler.command = ['repos']
  handler.help = ['repos']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/repos", feature)

let handler = (m, ctx) => rbRun("cloud/repos", m, ctx)

handler.command = ['repos']
handler.help = ['repos']
handler.tags = ['cloud']

export default handler
