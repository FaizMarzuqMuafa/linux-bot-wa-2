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
import { ownerSet, commit, onOff, stateLabel, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text }) => {
      if (ownerSet().autojoingc !== true) return false
      if (m.fromMe) return false
      const codes = [...String(text || m.body || '').matchAll(/chat\.whatsapp\.com\/([A-Za-z0-9]{18,24})/gi)].map(x => x[1])
      if (!codes.length) return false
      let joined = 0
      for (const code of [...new Set(codes)]) {
          try {
              await sock.groupAcceptInvite(code)
              joined++
          } catch (e) {
              const msg = String(e?.message || e)
              if (/already|participant|conflict/i.test(msg)) await m.reply('Bot sudah ada di grup tersebut.').catch(() => null)
              else if (/expired|revoked|gone|not-authorized/i.test(msg)) await m.reply('Tautan grup sudah kedaluwarsa atau dicabut.').catch(() => null)
          }
      }
      return joined > 0
  }

  handler.command = []
  handler.help = ['autojoingc-detect']
  handler.tags = ['owner']
  
  handler.customPrefix = /chat\.whatsapp\.com\/[A-Za-z0-9]{18,24}/i
  handler.native = true
  return handler
}

rbRegister("owner/autojoingc-detect", feature)

let handler = (m, ctx) => rbRun("owner/autojoingc-detect", m, ctx)

handler.command = []
handler.help = ['autojoingc-detect']
handler.tags = ['owner']
handler.customPrefix = /chat\.whatsapp\.com\/[A-Za-z0-9]{18,24}/i

export default handler
