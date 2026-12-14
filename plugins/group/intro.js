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
import { updateGroupSetting } from '../../lib/platform/whatsapp/client.js'
import { getIntro, hasImage, removeImage, sendIntro, help, isIntroAdmin, applyIntro } from '../../lib/features/group/commands/intro-core.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { sock, text, prefix, jid, sender, reply } = ctx
      const p = prefix || '.'
      const raw = (text || '').trim()
      const sub = (raw.split(/\s+/)[0] || '').toLowerCase()

      if (!raw) return sendIntro(sock, m, jid, sender)

      if (!(await isIntroAdmin(m, ctx))) return reply(global.mess.admin)

      const intro = getIntro(jid)

      if (['reset', 'hapus', 'delete'].includes(sub)) {
          removeImage(intro)
          updateGroupSetting(jid, 'intro', { text: undefined, image: undefined })
          return reply('Intro grup dikembalikan ke bawaan (teks dan foto dihapus).')
      }
      if (['hapusfoto', 'delfoto', 'nofoto', 'delimg'].includes(sub)) {
          if (!hasImage(intro)) return reply('Intro grup ini belum memakai foto.')
          removeImage(intro)
          updateGroupSetting(jid, 'intro', { image: undefined })
          return reply('Foto intro dihapus. Intro sekarang hanya teks.')
      }
      if (['set', 'edit'].includes(sub)) return applyIntro(m, ctx, raw.slice(sub.length).trim())

      return reply(help(p, intro))
  }

  handler.command = ['intro']
  handler.help = ['intro']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/intro", feature)

let handler = (m, ctx) => rbRun("group/intro", m, ctx)

handler.command = ['intro']
handler.help = ['intro']
handler.tags = ['group']
handler.group = true

export default handler
