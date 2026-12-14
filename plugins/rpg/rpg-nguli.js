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
  let handler = async (m) => {
      if (new Date() - global.db.data.users[m.sender].lastnguli > 86400000) {
          global.db.data.users[m.sender].limit += 10;
          m.reply('_Selamat Kamu Mendapatkan +10 Limit_');
          global.db.data.users[m.sender].lastnguli = Date.now();
      } else m.reply('Kamu Sudah Mengklaim Upah Nguli Hari Ini');
  };
  handler.help = ['rpg-nguli']
  handler.tags = ['rpg']
  handler.command = ['rpg-nguli']
  handler.group = true;

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-nguli", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-nguli", m, ctx)

handler.command = ['rpg-nguli']
handler.help = ['rpg-nguli']
handler.tags = ['rpg']
handler.group = true

export default handler
