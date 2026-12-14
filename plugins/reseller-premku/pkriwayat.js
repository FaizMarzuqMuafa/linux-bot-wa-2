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
import { adapt } from '../../lib/core/plugin-engine.js'
import { premku as pk } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, usedPrefix: p, isOwner }) => {
    if (!isOwner) return m.reply(global.mess.owner)
    const ui = pk.ui(m, conn, p)
    const { rp, cut, when, quick } = pk

    return pk.guard(m, ui, async () => {
      const { history } = pk.loadDb()
      if (!history.length) return ui.sendBtn('Belum ada riwayat order dari bot ini.', [quick('🛍️ Daftar Produk', `${p}pkproduk`), ui.menuBtn])

      const top = history.slice(0, 10)
      const rows = top.map((h) => ({
        id: `${p}pkstatus ${h.invoice}`,
        title: cut(h.invoice, 24),
        description: cut(`${h.product || '-'} x${h.qty || 1} • ${rp(h.total)}`, 72)
      }))
      const body = '*🧾 RIWAYAT ORDER*\n\n' + top.map((h, i) => `${i + 1}. ${h.invoice}\n    ${h.product || '-'} x${h.qty || 1} • ${rp(h.total)} • ${when(h.time)}`).join('\n')
      return ui.sendBtn(body, [
        { type: 'list', text: '🔎 Cek Status Order', sections: [{ title: 'Pilih invoice', rows }] },
        ui.menuBtn
      ])
    })
  }

  handler.help = ['pkriwayat']
  handler.tags = ['reseller-premku']
  handler.command = ['pkriwayat']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkriwayat", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkriwayat", m, ctx)

handler.command = ['pkriwayat']
handler.help = ['pkriwayat']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
