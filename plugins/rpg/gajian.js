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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    let LastClaim = global.db.data.users[m.sender].lastclaim
    let cdm = `${MeNit(new Date - LastClaim)}`
    let cds = `${DeTik(new Date - LastClaim)}`
    let cd1 = Math.ceil(44 - cdm)
    let cd2 = Math.ceil(59 - cds)
    if (new Date - global.db.data.users[m.sender].lastclaim > 2700000) {
      global.db.data.users[m.sender].money += 50000
      global.db.data.users[m.sender].exp += 100
      m.reply('Nih gaji lu +Rp50.000')
      global.db.data.users[m.sender].lastclaim = new Date * 1
    } else return m.reply(`Lu udah ambil jatah hari ini.\n\nTunggu ${cd1} Menit ${cd2} Detik!`)
  }
  handler.help = ['gajian']
  handler.tags = ['rpg']
  handler.command = ['gajian']
  handler.register = true
  handler.group = true
  handler.rpg = true

  function JaM(ms) {
    let h = isNaN(ms) ? '60' : Math.floor(ms / 3600000) % 60
    return [h].map(v => v.toString().padStart(2, 0) ).join(':')
  }

  function MeNit(ms) {
    let m = isNaN(ms) ? '60' : Math.floor(ms / 60000) % 60
    return [m].map(v => v.toString().padStart(2, 0) ).join(':')
  }

  function DeTik(ms) {
    let s = isNaN(ms) ? '60' : Math.floor(ms / 1000) % 60
    return [s].map(v => v.toString().padStart(2, 0) ).join(':')
  }

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/gajian", feature)

let handler = (m, ctx) => rbRun("rpg/gajian", m, ctx)

handler.command = ['gajian']
handler.help = ['gajian']
handler.tags = ['rpg']
handler.group = true

export default handler
