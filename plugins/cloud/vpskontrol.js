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
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const ACTIONS = {
      turnon:     { type: 'power_on',  icon: '🟢', label: 'MENYALAKAN' },
      turnoff:    { type: 'power_off', icon: '🔴', label: 'MEMATIKAN' },
      restartvps: { type: 'reboot',    icon: '🔄', label: 'ME-RESTART' },
      rebootvps:  { type: 'reboot',    icon: '🔄', label: 'ME-RESTART' }
  }

  let handler = async (m, ctx) => {
      const { reply, prefix, command, text } = ctx
      if (!(await V.guard(m, ctx))) return
      const act = ACTIONS[command]
      if (!act) return
      const id = String(text || '').trim()
      if (!V.validId(id)) return reply(`☾ ${V.B('FORMAT')}\n${prefix}${command} <droplet_id>\n\nLihat ID lewat ${prefix}listvps`)

      const r = await V.call('POST', `/droplets/${id}/actions`, { type: act.type })
      if (!r.ok) return reply(V.errText(prefix, command, r))
      await reply(`☾ ${V.B('AKSI DIKIRIM')}\n${V.LINE}\n${act.icon} ${act.label} VPS\nID     : ${id}\nStatus : ${r.data.action?.status || 'in-progress'}`)
  }

  handler.command = Object.keys(ACTIONS)
  handler.help = ['turnon', 'turnoff', 'restartvps']
  handler.tags = ['cloud']
  const __plugin = handler


  const rbPlugin = oneCommand(__plugin, 'vpskontrol', { menu: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("cloud/vpskontrol", feature)

let handler = (m, ctx) => rbRun("cloud/vpskontrol", m, ctx)

handler.command = ['vpskontrol', 'turnon', 'turnoff', 'restartvps', 'rebootvps']
handler.help = ['vpskontrol']
handler.tags = ['cloud']

export default handler
