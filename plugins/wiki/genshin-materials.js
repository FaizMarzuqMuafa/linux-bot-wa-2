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
  const cmdGensMaterials = rpgCmd(["genshin-materials"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} boreal wolf's milk*\nHarap berikan nama material.`);
                try {
                  let result = await genshindb.materials(text);
                  if (result) {
                    let response = `*Material Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                    response += `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n`;
                    response += `*Type:* ${result.type || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Material tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.materials("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Material yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensMaterials, 'genshin-materials')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-materials", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-materials", m, ctx)

handler.command = ['genshin-materials']
handler.help = ['genshin-materials']
handler.tags = ['wiki']

export default handler
