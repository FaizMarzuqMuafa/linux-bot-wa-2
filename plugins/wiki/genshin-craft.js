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
  const cmdGensCraft = rpgCmd(["genshin-craft"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} mystical enhancement ore*\nHarap berikan nama craft.`);
                try {
                  let result = await genshindb.crafts(text);
                  if (result) {
                    let response = `*Craft Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description}_\n\n`;
                    response += `*Type:* ${result.type || "Data tidak tersedia"}\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Craft tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.crafts("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Craft yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensCraft, 'genshin-craft')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-craft", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-craft", m, ctx)

handler.command = ['genshin-craft']
handler.help = ['genshin-craft']
handler.tags = ['wiki']

export default handler
