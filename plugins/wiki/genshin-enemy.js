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
  const cmdGensEnemy = rpgCmd(["genshin-enemy"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply( `Contoh: *${kaguya} ruin guard*\nHarap berikan nama musuh.`);
                try {
                  let result = await genshindb.enemies(text);
                  if (result) {
                    let response = `*Musuh Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                    response += `*Level:* ${result.level || "Data tidak tersedia"}\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                    response += `*Element:* ${result.element || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Musuh tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.enemies("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Musuh yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensEnemy, 'genshin-enemy')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-enemy", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-enemy", m, ctx)

handler.command = ['genshin-enemy']
handler.help = ['genshin-enemy']
handler.tags = ['wiki']

export default handler
