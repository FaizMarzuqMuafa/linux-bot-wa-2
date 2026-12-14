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
      const [acc, drops] = await Promise.all([V.call('GET', '/account'), V.call('GET', '/droplets?per_page=1')])
      if (!acc.ok) return reply(V.errText(prefix, command, acc))
      if (!drops.ok) return reply(V.errText(prefix, command, drops))

      const a = acc.data.account
      const used = drops.data.meta?.total ?? (drops.data.droplets || []).length
      await reply([
          `☾ ${V.B('KUOTA DIGITALOCEAN')}`, V.LINE,
          `Limit    : ${a.droplet_limit} droplet`, `Terpakai : ${used} droplet`, `Sisa     : ${Math.max(0, a.droplet_limit - used)} droplet`, V.LINE,
          `Email  : ${a.email}`, `Status : ${a.status}`
      ].join('\n'))
  }

  handler.command = ['sisavps', 'sisadroplet', 'vpsquota']
  handler.help = ['sisavps']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/sisavps", feature)

let handler = (m, ctx) => rbRun("cloud/sisavps", m, ctx)

handler.command = ['sisavps', 'sisadroplet', 'vpsquota']
handler.help = ['sisavps']
handler.tags = ['cloud']

export default handler
