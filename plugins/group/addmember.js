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
import { getMeta, memberId, waError } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const STATUS = {
      200: '✅ berhasil ditambahkan',
      408: '⏳ baru saja keluar, belum bisa ditambahkan',
      409: 'ℹ️ sudah ada di grup',
      401: '⛔ memblokir nomor ini',
      403: '🔒 privasi dibatasi, undangan dikirim lewat chat pribadi',
      500: '⚠️ gagal ditambahkan'
  }

  let handler = async (m, { sock, text, jid, reply, example, isAdmin, isOwner }) => {
      if (!isAdmin && !isOwner) return reply(global.mess.admin)

      try {
          const numbers = [...new Set((String(text).match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62')))]
          if (!numbers.length) return example('628123456789 628987654321')

          const res = await sock.groupParticipantsUpdate(jid, numbers.map(n => `${n}@s.whatsapp.net`), 'add')
          const meta = await getMeta(sock, jid, true).catch(() => null)
          const lines = []

          for (const r of res || []) {
              const status = Number(r.status)
              lines.push(`-▢ @${memberId(r.jid)} ${STATUS[status] || `kode ${status}`}`)
              if (status === 403) {
                  try {
                      const code = await sock.groupInviteCode(jid)
                      await sock.sendMessage(r.jid, { text: `Kamu diundang ke grup *${meta?.subject || 'grup'}*:\nhttps://chat.whatsapp.com/${code}` })
                  } catch {}
              }
          }

          return reply(`*▢ TAMBAH MEMBER*\n${lines.join('\n')}`, { mentions: (res || []).map(r => r.jid) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['addmember']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/addmember", feature)

let handler = (m, ctx) => rbRun("group/addmember", m, ctx)

handler.command = ['addmember']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
