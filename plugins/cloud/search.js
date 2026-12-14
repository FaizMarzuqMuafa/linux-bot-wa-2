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
      if (!text) return reply(`❌ *Format salah!*\n\nContoh: *${prefix}${command} baileys bot*`)

      await reactTo(sock, m, '⏳')
      try {
          const { data } = await ghGet(`https://api.github.com/search/repositories?q=${encodeURIComponent(text)}&per_page=5`)
          if (!data?.items?.length) {
              await reactTo(sock, m, '❌')
              return reply(`❌ Repositori GitHub untuk pencarian "*${text}*" tidak ditemukan!`)
          }

          let out = `🔍 *PENCARIAN REPOSITORI GITHUB*\n\nKata kunci: *${text}*\nTotal hasil: *${data.total_count.toLocaleString('id-ID')}*\n\n`
          data.items.forEach((it, i) => {
              out += `${i + 1}. *${it.full_name}*\n` +
                  `   📝 ${it.description || 'Tidak ada deskripsi'}\n` +
                  `   ⭐ ${it.stargazers_count} | 🔀 ${it.forks_count} | 💻 ${it.language || '-'}\n` +
                  `   🔗 ${it.html_url}\n\n`
          })

          const first = data.items[0]
          await sock.sendMessage(m.chat, { text: `${out.trim()}\n\n▢ ${prefix}ghclone ${first.full_name} — 📦 Download ${first.name}\n\n_Ketik ${prefix}ghclone <owner/repo> untuk download ZIP repo_` }, { quoted: m })
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHSEARCH ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(`❌ Gagal mencari repositori GitHub: ${ghErrMsg(e)}`)
      }
  }

  handler.command = ['search']
  handler.help = ['search']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/search", feature)

let handler = (m, ctx) => rbRun("cloud/search", m, ctx)

handler.command = ['search']
handler.help = ['search']
handler.tags = ['cloud']

export default handler
