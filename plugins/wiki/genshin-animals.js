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
  const cmdGensAnimals = rpgCmd(["genshin-animals"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply( `Contoh: *${kaguya} shiba*\nHarap berikan nama hewan.`);
                try {
                  let animal = await genshindb.animals(text);
                  if (animal) {
                    let response = `*Hewan Ditemukan: ${animal.name}*\n\n`;
                    response += `"${animal.description}"\n\n`;
                    response += `*Kategori:* ${animal.category || ""}\n`;
                    response += `*Jenis Hitungan:* ${animal.counttype || ""}\n`;
                    response += `_${animal.sortorder ? `Urutan Sortir: ${animal.sortorder}` : ""}_`;
                    reply(response);
                  } else {
                    reply("Hewan tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  try {
                    let animalCategories = await genshindb.animals(text, {
                      matchCategories: true
                    });
                    reply(`*Kategori Hewan ${text} :*\n\n- ${animalCategories.join("\n- ")}`);
                  } catch (error) {
                    console.error(error);
                    let allAnimalNames = await genshindb.animals("names", {
                      matchCategories: true
                    });
                    reply(`*Tidak Ditemukan*\n\n*Hewan yang tersedia:* ${allAnimalNames.join(", ")}`);
                  }
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensAnimals, 'genshin-animals')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-animals", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-animals", m, ctx)

handler.command = ['genshin-animals']
handler.help = ['genshin-animals']
handler.tags = ['wiki']

export default handler
