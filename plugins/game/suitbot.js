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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdSuitbot = rpgCmd(["suitbot"], async (A) => {
      const { m, XRG, isBan, XRB, XReaction, text, reply, kaguya, botname, pushname } = A
      switch (0) {
          default:
              {
              if (!m.isGroup) return XRG()
              if (isBan) return XRB()
              await XReaction()
              				const userChoice = text.toLowerCase();
              				const choices = ['batu', 'gunting', 'kertas'];
              				const botChoice = choices[Math.floor(Math.random() * choices.length)];
              				if (!choices.includes(userChoice)) {
              					return reply(`Pilih antara *batu*, *gunting*, atau *kertas* ya, Kak!\nContoh: ${kaguya} batu`);
              				}
              				let hasil = '';
              				if (userChoice === botChoice) {
              					hasil = `Kita Seri! kamu Pilih *${botChoice}* Dan aku juga pilih *${botChoice}*`;
              				} else if (
              					(userChoice === 'batu' && botChoice === 'gunting') ||
              					(userChoice === 'gunting' && botChoice === 'kertas') ||
              					(userChoice === 'kertas' && botChoice === 'batu')
              				) {
              					hasil = `😞 ${botname} Kalah, ${pushname} menang 👍\nAku pilih *${botChoice}*`;
              				} else {
              					hasil = `Yess, ${botname} menang! ${botname} pilih *${botChoice}*`;
              				}
                  reply(hasil);
              }

              break;
      }
  }, { tags: 'game' })

  const __plugin = cmdSuitbot


  const rbPlugin = oneCommand(__plugin, 'suitbot', { subs: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("game/suitbot", feature)

let handler = (m, ctx) => rbRun("game/suitbot", m, ctx)

handler.command = ['suitbot']
handler.help = ['suitbot']
handler.tags = ['game']

export default handler
