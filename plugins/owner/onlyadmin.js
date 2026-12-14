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
import { onOff, stateLabel, setConfig, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, command, prefix, reply }) => {
      let mode = onOff(String(text || '').trim().split(/\s+/)[0])
      if (command === 'selfadmin') mode = true
      if (command === 'publicadmin') mode = false
      if (mode === null) {
          return reply(`*▢ ONLY ADMIN*\nStatus : *${stateLabel(global.onlyadmin === true)}*\nSaat aktif, command bot di grup hanya bisa dipakai admin grup dan owner. Private chat tidak terpengaruh.\n\n${prefix}onlyadmin on\n${prefix}onlyadmin off`)
      }
      if ((global.onlyadmin === true) === mode) return reply(`･ﾟ✦ Only admin sudah *${mode ? 'aktif' : 'nonaktif'}*.`)
      const saved = setConfig('onlyadmin', mode)
      return reply(`･ﾟ✦ Only admin *${mode ? 'diaktifkan' : 'dimatikan'}*.${savedNote(saved)}`)
  }

  handler.command = ['onlyadmin', 'selfadmin', 'publicadmin', 'adminonly']
  handler.help = ['onlyadmin on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/onlyadmin", feature)

let handler = (m, ctx) => rbRun("owner/onlyadmin", m, ctx)

handler.command = ['onlyadmin', 'selfadmin', 'publicadmin', 'adminonly']
handler.help = ['onlyadmin on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
