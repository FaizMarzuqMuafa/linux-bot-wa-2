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
    name: 'patungan', alias: [], category: 'tools', noLimit: true, cmds: ['patungan'],
    desc: 'Bagi tagihan patungan dengan pajak, service charge, dan pembulatan',
    run: async ({ args, prefix, reply }) => {
      const total = K.parseNominal(args[0]), n = parseInt(args[1], 10)
      const pajak = args[2] !== undefined ? parseFloat(args[2]) : 0, svc = args[3] !== undefined ? parseFloat(args[3]) : 0
      if (!(total > 0) || !(n >= 1) || n > 500 || !(pajak >= 0) || !(svc >= 0))
        return reply(`☾ ${B('PATUNGAN')}\n${prefix}patungan <total> <orang> [pajak%] [service%]\nContoh: ${prefix}patungan 450rb 5 10 5\n_Total boleh ditulis 450rb, 1,5jt, atau 250000_`)
      const sv = total * svc / 100, tx = (total + sv) * pajak / 100, grand = total + sv + tx, per = grand / n, round = Math.ceil(per / 100) * 100
      let t = `☾ ${B('HITUNG PATUNGAN')}\n\n${B('Subtotal')} : ${K.rupiah(total)}\n`
      if (svc) t += `${B('Service')} ${svc}% : ${K.rupiah(sv)}\n`
      if (pajak) t += `${B('Pajak')} ${pajak}% : ${K.rupiah(tx)}\n`
      t += `${B('Total')} : *${K.rupiah(grand)}*\n${B('Orang')} : ${n}\n\n┣ Per orang : *${K.rupiah(per)}*\n┗ Dibulatkan : *${K.rupiah(round)}*`
      if (round * n - grand > 0.5) t += `\n\n_Kelebihan pembulatan: ${K.rupiah(round * n - grand)}_`
      return reply(t)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/patungan", feature)

let handler = (m, ctx) => rbRun("tools/patungan", m, ctx)

handler.command = ['patungan']
handler.help = ['patungan']
handler.tags = ['tools']
handler.description = 'Bagi tagihan patungan dengan pajak, service charge, dan pembulatan'

export default handler
