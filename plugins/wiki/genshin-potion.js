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
  const cmdGensPotion = rpgCmd(["genshin-potion"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} squirrel fish*\nHarap berikan nama ramuan atau makanan.`)
                try {
                  let result = await genshindb.foods(text);
                  if (result) {
                    let response = `*Ramuan atau Makanan Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                    response += `*Efek:* ${result.effect || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply(`Ramuan atau makanan '${text}' tidak ditemukan.`);
                  }
                } catch (error) {
                  console.error(error);
                  try {
                    let availableFoods = await genshindb.foods("names", {
                      matchCategories: true
                    });
                    reply(`*List ${text} foods :*\n\n- ${availableFoods.join("\n- ")}`);
                  } catch (error) {
                    console.error(error);
                    let availableFoods = await genshindb.foods("names", {
                      matchCategories: true
                    });
                    reply(`*Not Found*\n\n*Available foods is :*\n${availableFoods.join(", ")}`);
                  }
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensPotion, 'genshin-potion')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-potion", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-potion", m, ctx)

handler.command = ['genshin-potion']
handler.help = ['genshin-potion']
handler.tags = ['wiki']

export default handler
