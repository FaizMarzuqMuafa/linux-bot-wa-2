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
import { getMeta, resolveTargets, botMember, botIsAdmin, memberId, waError, notifyWarnKick } from '../../lib/platform/whatsapp/client.js'
import { memberIds, resetWarn, addWarn, getWarn, warnLimit } from '../../lib/security/access-control.js'
import { isOwnerMember } from '../../lib/features/group/commands/owner-member.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { sock, text = '', jid, isAdmin, isOwner, reply, example } = ctx
      const limit = warnLimit(jid)

      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)

          const meta = await getMeta(sock, jid, true)
          const me = botMember(sock, meta)
          const found = resolveTargets(m, text, meta)
          if (!found.length) return example('@user alasan  (atau reply pesannya)')

          const reason = text.replace(/@\d+/g, '').replace(/\d{8,15}/g, '').trim() || 'melanggar aturan grup'
          const lines = []
          const kicks = []
          for (const p of found) {
              const tag = `@${memberId(p.id)}`
              if (p.id === me?.id) { lines.push(`-▢ ${tag} (bot sendiri) dilewati`); continue }
              if (p.admin) { lines.push(`-▢ ${tag} (admin) dilewati`); continue }
              if (await isOwnerMember(sock, p)) { lines.push(`-▢ ${tag} (owner) dilewati`); continue }

              const { count } = addWarn(jid, memberIds(p), reason, p.id)
              if (count < limit) { lines.push(`⚠️ ${tag} peringatan *${count}/${limit}*`); continue }

              if (!botIsAdmin(sock, meta)) { lines.push(`⚠️ ${tag} mencapai batas *${count}/${limit}*, tapi bot belum admin sehingga tidak bisa mengeluarkan.`); continue }
              const entry = getWarn(jid, memberIds(p))
              const out = await sock.groupParticipantsUpdate(jid, [p.id], 'remove').then(() => true).catch(() => false)
              if (out) { resetWarn(jid, memberIds(p)); lines.push(`⚠️ ${tag} mencapai batas *${count}/${limit}* dan dikeluarkan.`) }
              else lines.push(`⚠️ ${tag} mencapai batas *${count}/${limit}*, tapi gagal dikeluarkan.`)
              kicks.push({ p, entry, out })
          }
          lines.push('', `Alasan: ${reason}`)
          const res = await reply(lines.join('\n'), { mentions: found.map(p => p.id) })
          for (const k of kicks) await notifyWarnKick(sock, jid, meta, k.p.id, k.entry, k.out)
          return res
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['warn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/warn", feature)

let handler = (m, ctx) => rbRun("group/warn", m, ctx)

handler.command = ['warn']
handler.tags = ['group']
handler.group = true

export default handler
