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
  let handler = async (m, { conn, text, usedPrefix: p, isOwner }) => {
    if (!isOwner) return m.reply(global.mess.owner)
    const ui = pk.ui(m, conn, p)
    const { rp, icon, quick, copy } = pk
    const invoice = String(text || '').trim().split(/\s+/)[0] || pk.loadDb().deposits[0]?.invoice

    return pk.guard(m, ui, async () => {
      if (!invoice) return ui.sendBtn('Belum ada deposit. Buat dulu lewat tombol.', [quick('💰 Deposit Saldo', `${p}pkdeposit`), ui.menuBtn])
      const d = await pk.api('pay_status', { invoice })
      const x = d.data || {}
      const st = String(x.status || '').toLowerCase()
      const head = `*${icon(st)} STATUS DEPOSIT*\n\n🧾 Invoice : ${x.invoice || invoice}\n📌 Status : *${st || '-'}*${x.total_bayar ? `\n💳 Total bayar : ${rp(x.total_bayar)}` : ''}\n💬 ${d.message || ''}`

      if (st === 'pending') {
        const img = await pk.qr(null, x.qr_raw).catch(() => null)
        return ui.sendBtn(head, [
          quick('🔄 Cek Lagi', `${p}pkdepstatus ${invoice}`),
          quick('🚫 Batalkan Deposit', `${p}pkdepcancel ${invoice}`),
          ...(x.total_bayar ? [copy('📋 Salin Total Bayar', x.total_bayar)] : []),
          ui.menuBtn
        ], img || undefined)
      }
      return ui.sendBtn(head, [quick('👤 Profil & Saldo', `${p}pkprofil`), quick('💰 Deposit Lagi', `${p}pkdeposit`), ui.menuBtn])
    })
  }

  handler.help = ['pkdepstatus']
  handler.tags = ['reseller-premku']
  handler.command = ['pkdepstatus']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkdepstatus", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkdepstatus", m, ctx)

handler.command = ['pkdepstatus']
handler.help = ['pkdepstatus']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
