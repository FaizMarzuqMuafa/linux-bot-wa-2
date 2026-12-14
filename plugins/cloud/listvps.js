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
      const { reply, prefix, command } = ctx
      if (!(await V.guard(m, ctx))) return
      const r = await V.call('GET', '/droplets?per_page=100')
      if (!r.ok) return reply(V.errText(prefix, command, r))

      const list = r.data.droplets || []
      if (!list.length) return reply(`☾ ${V.B('LIST VPS')}\n${V.LINE}\nBelum ada VPS.`)

      const rows = list.map(d => [
          `${d.status === 'active' ? '🟢' : '🔴'} ${V.B(d.name)}`,
          `ID     : ${d.id}`,
          `IP     : ${V.publicIp(d)}`,
          `Spek   : ${d.memory} MB • ${d.vcpus} vCPU • ${d.disk} GB`,
          `Region : ${d.region?.slug || '-'}`
      ].join('\n'))
      await reply([`☾ ${V.B('LIST VPS DIGITALOCEAN')}`, `Total : ${list.length} droplet`, V.LINE, rows.join('\n\n')].join('\n'))
  }

  handler.command = ['listvps', 'listdroplet', 'vpslist']
  handler.help = ['listvps']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/listvps", feature)

let handler = (m, ctx) => rbRun("cloud/listvps", m, ctx)

handler.command = ['listvps', 'listdroplet', 'vpslist']
handler.help = ['listvps']
handler.tags = ['cloud']

export default handler
