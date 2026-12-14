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
import { asisten as K } from '../../lib/security/access-control.js'
import { B } from '../../lib/security/access-control.js'
import { fromSpec } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const spec = {
    name: 'tipresto', alias: [], category: 'tools', noLimit: true, cmds: ['tipresto'],
    desc: 'Hitung tagihan restoran: service charge + pajak, dibagi per orang',
    run: async ({ args, prefix, reply }) => {
      const sub = K.parseNominal(args[0]), sv = args[1] === undefined ? 0 : parseFloat(String(args[1]).replace(',', '.')), tx = args[2] === undefined ? 0 : parseFloat(String(args[2]).replace(',', '.')), n = args[3] === undefined ? 1 : parseInt(args[3], 10)
      if (!(sub > 0) || !(sv >= 0 && sv <= 100) || !(tx >= 0 && tx <= 100) || !(n >= 1 && n <= 200)) return reply(`🧾 ${B('TAGIHAN RESTO')}\n${prefix}tip <subtotal> [service%] [pajak%] [orang]\n${prefix}tip 350rb 5 10 4\n_Subtotal boleh 350000 / 350rb / 1,2jt. Service & pajak dalam persen (bawaan 0)._`)
      const svc = sub * sv / 100, tax = (sub + svc) * tx / 100, total = sub + svc + tax, per = Math.ceil(total / n / 100) * 100
      return reply(`🧾 ${B('TAGIHAN RESTO')}\n┣ Subtotal : ${K.rupiah(sub)}\n┣ Service  : ${K.rupiah(svc)} (${sv}%)\n┣ Pajak    : ${K.rupiah(tax)} (${tx}% dari subtotal+service)\n┣ ${B('Total')}    : *${K.rupiah(total)}*\n┗ Per orang (${n}): *${K.rupiah(per)}* _(dibulatkan ke atas Rp100)_`)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/tipresto", feature)

let handler = (m, ctx) => rbRun("tools/tipresto", m, ctx)

handler.command = ['tipresto']
handler.help = ['tipresto']
handler.tags = ['tools']
handler.description = 'Hitung tagihan restoran: service charge + pajak, dibagi per orang'

export default handler
