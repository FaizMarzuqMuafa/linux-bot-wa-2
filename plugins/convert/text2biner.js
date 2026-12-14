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

const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text, usedPrefix, command }) => {
      if (!text) return m.reply(`🚩 *TEXT TO BINARY*\n\nMasukkan teks yang ingin diubah!\n\n*ᴄᴏɴᴛᴏʜ:* \`${usedPrefix + command} Halo\``);

      try {
          const binary = text.split('').map(char => {
              return char.charCodeAt(0).toString(2).padStart(8, '0');
          }).join(' ');

          await m.reply(`* *ʜᴀsɪʟ:**\n\n\`\`\`${binary}\`\`\``);
      } catch (e) {
          m.reply(`❌ *Error:* ${e.message}`);
      }
  };

  handler.help = ['text2biner <teks>'];
  handler.tags = ['convert']
  handler.command = ['text2biner']

  handler.limit = true;
  return handler
}

rbRegister("convert/text2biner", feature)

let handler = (m, ctx) => rbRun("convert/text2biner", m, ctx)

handler.command = ['text2biner']
handler.help = ["text2biner <teks>"]
handler.tags = ['convert']

export default handler
