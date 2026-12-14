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
import { B } from '../../lib/security/access-control.js'
import { asisten as K } from '../../lib/security/access-control.js'
import { fromSpec } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')

  const spec = {
    name: 'finansial', as: 'thr', alias: ['thr', 'laba', 'untung', 'labarugi'], category: 'tools', cmds: ['finansial'], noLimit: true,
    desc: 'Hitung THR (sesuai masa kerja) dan laba/margin penjualan',
    run: async ({ reply, args, prefix, command }) => {
      if (command === 'thr') {
        const g = K.parseNominal(args[0]), mk = Number(args[1])
        if (!Number.isFinite(g) || g <= 0 || !Number.isFinite(mk) || mk < 0) return reply(`Contoh: ${prefix}thr 5jt 8  (gaji 5 juta, masa kerja 8 bulan)`)
        if (mk < 1) return reply('Masa kerja kurang dari 1 bulan belum berhak atas THR.')
        const thr = mk >= 12 ? g : g * mk / 12
        return reply(`${B('THR')}\nGaji + tunjangan tetap : ${rp(g)}\nMasa kerja             : ${mk} bulan\n${mk >= 12 ? 'Masa kerja ≥ 12 bulan → 1× gaji' : `Proporsional → ${mk}/12 × gaji`}\n\nPerkiraan THR : *${rp(thr)}*\n_Rumus umum Permenaker 6/2016; aturan perusahaan bisa berbeda._`)
      }
      const m = K.parseNominal(args[0]), j = K.parseNominal(args[1])
      if (!Number.isFinite(m) || !Number.isFinite(j) || m <= 0 || j < 0) return reply(`Contoh: ${prefix}laba 80rb 100rb  (modal 80 ribu, jual 100 ribu)\nOpsional jumlah barang: ${prefix}laba 80rb 100rb 50`)
      const qty = Math.max(1, Math.floor(Number(args[2]) || 1)), p = j - m
      return reply(`${B('LABA / RUGI')}\nModal / unit : ${rp(m)}\nJual / unit  : ${rp(j)}\n${p >= 0 ? 'Laba' : 'Rugi'} / unit  : *${rp(Math.abs(p))}*\nMargin       : ${(p / j * 100 || 0).toFixed(1)}% dari harga jual\nMarkup       : ${(p / m * 100).toFixed(1)}% dari modal${qty > 1 ? `\n\nUntuk ${qty} unit:\nModal ${rp(m * qty)} • Omzet ${rp(j * qty)}\n${p >= 0 ? 'Laba' : 'Rugi'} total : *${rp(Math.abs(p) * qty)}*` : ''}`)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/finansial", feature)

let handler = (m, ctx) => rbRun("tools/finansial", m, ctx)

handler.command = ['finansial', 'thr', 'laba', 'untung', 'labarugi']
handler.help = ['finansial']
handler.tags = ['tools']
handler.description = 'Hitung THR (sesuai masa kerja) dan laba/margin penjualan'
handler.as = 'thr'

export default handler
