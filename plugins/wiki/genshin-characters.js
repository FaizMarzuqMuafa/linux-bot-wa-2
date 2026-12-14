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
  const cmdGensCharacters = rpgCmd(["genshin-characters"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} diluc*\nHarap berikan nama karakter.`);
                try {
                  let result = await genshindb.characters(text);
                  if (result) {
                    let response = `*Karakter Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description}_\n\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                    response += `*Vision:* ${result.vision || "Data tidak tersedia"}\n`;
                    response += `*Senjata:* ${result.weapon || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Karakter tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.characters("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Karakter yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensCharacters, 'genshin-characters')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-characters", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-characters", m, ctx)

handler.command = ['genshin-characters']
handler.help = ['genshin-characters']
handler.tags = ['wiki']

export default handler
