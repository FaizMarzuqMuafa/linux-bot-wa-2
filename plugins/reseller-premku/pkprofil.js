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
    const { rp, quick } = pk

    return pk.guard(m, ui, async () => {
      const u = (await pk.api('profile')).data || {}
      return ui.sendBtn(
        `*👤 PROFIL PREMKU*\n\n🙍 Username : ${u.username}\n📱 WhatsApp : ${u.whatsapp}\n💳 Saldo : *${rp(u.saldo)}*\n🗓️ Terdaftar : ${u.registered_at}`,
        [quick('💰 Deposit Saldo', `${p}pkdeposit`), quick('🛍️ Daftar Produk', `${p}pkproduk`), quick('🧾 Riwayat Order', `${p}pkriwayat`), ui.menuBtn]
      )
    })
  }

  handler.help = ['pkprofil']
  handler.tags = ['reseller-premku']
  handler.command = ['pkprofil']
  handler.owner = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/pkprofil", feature)

let handler = (m, ctx) => rbRun("reseller-premku/pkprofil", m, ctx)

handler.command = ['pkprofil']
handler.help = ['pkprofil']
handler.tags = ['reseller-premku']
handler.owner = true

export default handler
