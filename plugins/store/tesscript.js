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
import { storeReply, storeDB, resolveScript, sendScriptFile, hasScript, scriptSource } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { clearScriptCache } from '../../lib/features/store/merchant/url-file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const [codeRaw, flag] = (text || '').trim().split(/\s+/)
      autoSeed()
      const d = storeDB()

      if (codeRaw === 'clear') return reply(`🧹 Cache script dihapus (${clearScriptCache()} file).`)
      const code = String(codeRaw || '').toLowerCase()
      const pr = d.products[code]
      if (!pr) return reply(`Format: ${p}tesscript <kode> [fresh]\nContoh: ${p}tesscript sc-kaguya\nHapus cache: ${p}tesscript clear`)
      if (!hasScript(pr)) return reply(`Produk ${code} tidak punya file/url script.`)

      if (flag === 'fresh' && pr.url) clearScriptCache(pr.url)
      await reply(`⏳ Mengambil script ${code} dari ${scriptSource(pr)} ...`)
      const t = Date.now()
      const f = await resolveScript(pr)
      if (!f.ok) return reply(`❌ Gagal: ${f.reason}`)
      const ok = await sendScriptFile(sock, m.chat, pr, m)
      return reply(ok
          ? `✅ ${f.name} (${(f.size / 1048576).toFixed(2)} MB) terkirim dalam ${((Date.now() - t) / 1000).toFixed(1)} detik${f.cached ? ' (dari cache)' : ''}.`
          : '❌ File siap tapi gagal dikirim ke chat.')
  }

  handler.command = ['tesscript']
  handler.tags = ['store']
  handler.help = ['tesscript']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/tesscript", feature)

let handler = (m, ctx) => rbRun("store/tesscript", m, ctx)

handler.command = ['tesscript']
handler.help = ['tesscript']
handler.tags = ['store']
handler.owner = true

export default handler
