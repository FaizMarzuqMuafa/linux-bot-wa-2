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
  const cmdGensEmoji = rpgCmd(["genshin-emoji"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} anemo*\nHarap berikan nama emoji.`);
                try {
                  let result = await genshindb.emojis(text);
                  if (result) {
                    let response = `*Emoji Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description}_\n\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Emoji tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.emojis("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Emoji yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensEmoji, 'genshin-emoji')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-emoji", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-emoji", m, ctx)

handler.command = ['genshin-emoji']
handler.help = ['genshin-emoji']
handler.tags = ['wiki']

export default handler
