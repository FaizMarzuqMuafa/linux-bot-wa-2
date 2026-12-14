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
    const ui = pk.ui(m, conn, p)
    const { quick } = pk

    const rows = [
      { id: `${p}pkproduk`, title: '🛍️ Daftar Produk', description: 'Lihat produk, harga & stok' },
      { id: `${p}pkstok`, title: '📊 Cek Stok', description: 'Pilih produk untuk cek stok realtime' }
    ]
    const buttons = [quick('🛍️ Daftar Produk', `${p}pkproduk`)]
    let body = '*🛒 PREMKU*\n\nPilih menu lewat tombol di bawah.'

    if (isOwner) {
      rows.push(
        { id: `${p}pkprofil`, title: '👤 Profil & Saldo', description: 'Info akun & saldo Premku' },
        { id: `${p}pkriwayat`, title: '🧾 Riwayat Order', description: 'Order terakhir & cek status' },
        { id: `${p}pkdeposit`, title: '💰 Deposit Saldo', description: 'Bayar via QRIS' },
        { id: `${p}pkdepstatus`, title: '🔎 Status Deposit', description: 'Cek deposit terakhir' },
        { id: `${p}pkdepcancel`, title: '🚫 Batalkan Deposit', description: 'Batalkan deposit pending terakhir' }
      )
      buttons.push(quick('👤 Profil & Saldo', `${p}pkprofil`), quick('💰 Deposit Saldo', `${p}pkdeposit`))
      body += `\n\n🔑 API key: ${pk.hasKey() ? '✅ terpasang' : '❌ belum diisi (global.token.premku di config.js)'}`
    }

    buttons.push({ type: 'list', text: '📋 Menu Lengkap', sections: [{ title: 'Premku', rows }] })
    return ui.sendBtn(body, buttons)
  }

  handler.help = ['premku']
  handler.tags = ['reseller-premku']
  handler.command = ['premku']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'reseller-premku' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("reseller-premku/premku", feature)

let handler = (m, ctx) => rbRun("reseller-premku/premku", m, ctx)

handler.command = ['premku']
handler.help = ['premku']
handler.tags = ['reseller-premku']

export default handler
