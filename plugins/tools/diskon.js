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
    name: 'diskon', alias: [], category: 'tools', noLimit: true, cmds: ['diskon'],
    desc: 'Hitung harga setelah diskon (bisa bertingkat, mis. 50+20) dan PPN',
    run: async ({ args, prefix, reply }) => {
      const harga = K.parseNominal(args[0]), ds = String(args[1] || '').replace(/%/g, '').split('+').map(parseFloat), ppn = args[2] !== undefined ? parseFloat(args[2]) : 0
      if (!(harga > 0) || !ds.length || ds.some(d => !(d >= 0 && d <= 100)) || !(ppn >= 0))
        return reply(`☾ ${B('HITUNG DISKON')}\n${prefix}diskon <harga> <diskon%> [ppn%]\nDiskon bertingkat pakai tanda +\nContoh: ${prefix}diskon 500rb 50+20 11`)
      let cur = harga; const steps = []
      for (const d of ds) { const cut = cur * d / 100; cur -= cut; steps.push(`· −${d}% = ${K.rupiah(cut)}`) }
      const pajak = cur * ppn / 100, hemat = harga - cur
      let t = `☾ ${B('HITUNG DISKON')}\n\n${B('Harga awal')} : ${K.rupiah(harga)}\n${steps.join('\n')}\n\n${B('Setelah diskon')} : *${K.rupiah(cur)}*\n`
      if (ppn) t += `${B('PPN')} ${ppn}% : +${K.rupiah(pajak)}\n${B('Total bayar')} : *${K.rupiah(cur + pajak)}*\n`
      return reply(t + `\nHemat ${K.rupiah(hemat)} (${(hemat / harga * 100).toFixed(1)}%)`)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/diskon", feature)

let handler = (m, ctx) => rbRun("tools/diskon", m, ctx)

handler.command = ['diskon']
handler.help = ['diskon']
handler.tags = ['tools']
handler.description = 'Hitung harga setelah diskon (bisa bertingkat, mis. 50+20) dan PPN'

export default handler
