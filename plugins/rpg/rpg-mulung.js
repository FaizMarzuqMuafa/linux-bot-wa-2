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
import { adapt, clockString } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const timeout = 1800000;

  let handler = async (m, { conn }) => {
      let user = global.db.data.users[m.sender];
      let now = Date.now();
      let wait = timeout - (now - user.lastmulung);
      if (now - user.lastmulung < timeout) throw `Kamu sedang kelelahan untuk mulung 😵\nTunggu *${clockString(wait)}* lagi`;

      let botol = Math.floor(Math.random() * 100);
      let kaleng = Math.floor(Math.random() * 40);
      let kardus = Math.floor(Math.random() * 20);

      user.botol += botol;
      user.kaleng += kaleng;
      user.kardus += kardus;
      user.lastmulung = now;

      m.reply(`*Hasil Mulung Kamu* :
- Botol : *${botol}*
- Kardus : *${kardus}*
- Kaleng : *${kaleng}*`);

      setTimeout(() => {
          conn.reply(m.chat, `♻️ Yuk waktunya *mulung lagi*!`, m);
      }, timeout);
  };

  handler.help = ['rpg-mulung']
  handler.tags = ['rpg']
  handler.command = ['rpg-mulung']
  handler.group = true;

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-mulung", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-mulung", m, ctx)

handler.command = ['rpg-mulung']
handler.help = ['rpg-mulung']
handler.tags = ['rpg']
handler.group = true

export default handler
