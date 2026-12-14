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
  let handler = async(m, { groupMetadata, command, conn, text, args, usedPrefix }) => {
      if (!args[0] || isNaN(args[0])) {
          throw '*Example*: .sawer 1000';
      };
      let count = parseInt(args[0]);
      let ps = groupMetadata.participants.map(v => v.id);
      let a = ps[Math.floor(Math.random() * ps.length)];
      let name = await conn.getName(m.sender);
      let user = global.db.data.users[m.sender];
      let aa = global.db.data.users[a];

      if (user.money < count) return m.reply(`money kamu tidak cukup untuk sawer sebanyak ${count}`)

      let hsl = `*@${a.split`@`[0]}* Kamu mendapatkan saweran dari @${m.sender.split`@`[0]} sebesar *${count}* `;
      user.money -= count;
      aa.money += count;

      conn.reply(m.chat, hsl, m);
  }

  handler.help = ['sawer']
  handler.tags = ['rpg']
  handler.command = ['sawer']
  handler.group = true;
  handler.rpg = true;
  handler.register = true;

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/sawer", feature)

let handler = (m, ctx) => rbRun("rpg/sawer", m, ctx)

handler.command = ['sawer']
handler.help = ['sawer']
handler.tags = ['rpg']
handler.group = true

export default handler
