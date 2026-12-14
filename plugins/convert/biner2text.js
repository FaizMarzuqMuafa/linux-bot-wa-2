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
      if (!text) return m.reply(`🚩 *BINARY TO TEXT*\n\nMasukkan kode biner yang ingin diubah!\n\n*ᴄᴏɴᴛᴏʜ:* \`${usedPrefix + command} 01001000 01100001 01101100 01101111\``);

      try {
          const binary = text.replace(/\s+/g, '');
          if (binary.length % 8 !== 0) throw new Error("Format biner tidak valid (harus kelipatan 8 bit).");

          const result = binary.match(/.{1,8}/g).map(bin => {
              return String.fromCharCode(parseInt(bin, 2));
          }).join('');

          await m.reply(`* *ʜᴀsɪʟ:**\n\n\`\`\`${result}\`\`\``);
      } catch (e) {
          m.reply(`❌ *Error:* ${e.message}`);
      }
  };

  handler.help = ['biner2text <kode biner>'];
  handler.tags = ['convert']
  handler.command = ['biner2text']

  handler.limit = true;
  return handler
}

rbRegister("convert/biner2text", feature)

let handler = (m, ctx) => rbRun("convert/biner2text", m, ctx)

handler.command = ['biner2text']
handler.help = ["biner2text <kode biner>"]
handler.tags = ['convert']

export default handler
