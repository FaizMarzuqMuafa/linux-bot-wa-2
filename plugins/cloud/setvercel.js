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
import { applyConfigChanges } from '../../lib/utils/file.js'
import { getOwn, setOwn, delOwn, resolve, mask, secretGuard, wipeMessage } from '../../lib/security/credentials.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply, sender, isOwner }) => {
      const args = String(text || '').trim().split(/\s+/).filter(Boolean)
      const cmd = `${prefix}${command}`

      if (!args.length) {
          const own = getOwn(sender, 'vercel')
          const now = resolve('vercel')
          const sumber = now.source === 'user' ? 'token milikmu' : now.source === 'config' ? 'bawaan bot (config.js)' : 'belum ada'
          return reply(
              `▲ *VERCEL TOKEN*\n\n` +
              `• Token kamu : \`${own ? mask(own.token) : 'belum diset'}\`\n` +
              `• Team ID    : ${own?.teamId || '-'}\n` +
              `• Yang dipakai : ${sumber}\n\n` +
              `Simpan: *${cmd} <token> [teamId]*\nHapus : *${cmd} hapus*\n` +
              `_Lakukan di chat pribadi. Teamid hanya diisi kalau deploy ke Team._`
          )
      }

      if (/^(hapus|delete|del|reset)$/i.test(args[0])) {
          return reply(delOwn(sender, 'vercel') ? '🗑️ Token Vercel milikmu dihapus.' : 'Kamu belum menyimpan token Vercel.')
      }

      if (/^(global|config)$/i.test(args[0])) {
          if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
          if (!args[1]) return reply(`Contoh: *${cmd} global <token> [teamId]*`)
          if (!(await secretGuard(sock, m, reply, prefix))) return
          global.token.vercel = args[1]
          global.token.vercelTeamId = args[2] || ''
          const saved = applyConfigChanges([
              { op: 'nested', path: 'token.vercel', value: args[1] },
              { op: 'nested', path: 'token.vercelTeamId', value: args[2] || '' }
          ]).ok
          await wipeMessage(sock, m)
          return reply(saved ? '✅ Token Vercel bawaan (config.js) diperbarui.' : '✅ Token bawaan aktif di memory, tetapi gagal menyimpan ke config.js.')
      }

      if (!(await secretGuard(sock, m, reply, prefix))) return
      const [token, teamId] = args
      if (token.length < 20 || !/^[\w-]+$/.test(token)) return reply('Token tidak terlihat valid. Buat token di vercel.com/account/tokens')
      const st = setOwn(sender, 'vercel', { token, teamId: teamId || '' })
      await wipeMessage(sock, m)
      return reply(`✅ *Token Vercel ${st === 'diganti' ? 'diganti dengan yang baru' : 'tersimpan'}* dan dipakai untuk akunmu saja. Tidak perlu set ulang lagi.

Coba: ${prefix}vercel listvercel
_Pesan berisi token sudah coba dihapus; kalau masih ada, hapus manual._`)
  }

  handler.command = ['setvercel']
  handler.help = ['setvercel <token> [teamId]']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/setvercel", feature)

let handler = (m, ctx) => rbRun("cloud/setvercel", m, ctx)

handler.command = ['setvercel']
handler.help = ['setvercel <token> [teamId]']
handler.tags = ['cloud']

export default handler
