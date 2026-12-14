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
import { ghGet } from '../../lib/security/access-control.js'
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      if (!text) return reply(`*GitHub User Stalker*\n\nContoh:\n${prefix}${command} torvalds\n${prefix}${command} octocat`)

      const username = text.trim().split(/\s+/)[0].replace('@', '')
      await reactTo(sock, m, '⏳')
      try {
          const { data: u } = await ghGet(`https://api.github.com/users/${encodeURIComponent(username)}`)
          const caption =
              `👤 *GITHUB USER PROFILE*\n\n` +
              `• *Nama:* ${u.name || '-'}\n` +
              `• *Username:* @${u.login}\n` +
              `• *Bio:* ${u.bio || '-'}\n` +
              `• *Perusahaan:* ${u.company || '-'}\n` +
              `• *Lokasi:* ${u.location || '-'}\n` +
              `• *Public Repos:* ${u.public_repos}\n` +
              `• *Followers:* ${u.followers.toLocaleString('id-ID')}\n` +
              `• *Following:* ${u.following.toLocaleString('id-ID')}\n` +
              `• *Bergabung:* ${new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}\n` +
              `• *URL:* ${u.html_url}`

          if (u.avatar_url) await sock.sendMessage(m.chat, { image: { url: u.avatar_url }, caption }, { quoted: m })
          else await reply(caption)
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHSTALK ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(e?.response?.status === 404 ? `❌ Username GitHub *${username}* tidak ditemukan.` : `❌ Gagal mengambil profil: ${e?.message || 'error'}`)
      }
  }

  handler.command = ['stalk']
  handler.help = ['stalk']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/stalk", feature)

let handler = (m, ctx) => rbRun("cloud/stalk", m, ctx)

handler.command = ['stalk']
handler.help = ['stalk']
handler.tags = ['cloud']

export default handler
