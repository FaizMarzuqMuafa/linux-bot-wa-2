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
import * as V from '../../lib/services/vps/digitalocean.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, ctx) => {
      const { reply, prefix, command, text } = ctx
      if (!(await V.guard(m, ctx))) return
      const id = String(text || '').trim()
      if (!V.validId(id)) return reply(`☾ ${V.B('FORMAT')}\n${prefix}${command} <droplet_id>\n\nLihat ID lewat ${prefix}listvps`)

      const r = await V.call('DELETE', `/droplets/${id}`)
      if (!r.ok) return reply(V.errText(prefix, command, r))
      await reply(`☾ ${V.B('VPS DIHAPUS')}\n${V.LINE}\nID : ${id}\nVPS beserta datanya sudah dihapus permanen.`)
  }

  handler.command = ['delvps', 'deldroplet', 'deletevps']
  handler.help = ['delvps']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/delvps", feature)

let handler = (m, ctx) => rbRun("cloud/delvps", m, ctx)

handler.command = ['delvps', 'deldroplet', 'deletevps']
handler.help = ['delvps']
handler.tags = ['cloud']

export default handler
