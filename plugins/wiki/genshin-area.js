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
  const cmdGensArea = rpgCmd(["genshin-area"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
              if (!text) return reply(`Contoh: *${kaguya} liyue*\nHarap berikan nama tempat.`);
                try {
                  let result = await genshindb.geographies(text);
                  if (result) {
                    let response = `*Info Geografi: ${result.name}*\n\n`;
                    response += `_${result.description}_\n\n`;
                    response += `*Area:* ${result.area || "Data tidak tersedia"}\n`;
                    response += `*Region:* ${result.region || "Data tidak tersedia"}\n`;
                    response += `*Urutan Sortir:* ${result.sortorder || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Geografi tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.geographies("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Geografi yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensArea, 'genshin-area')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-area", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-area", m, ctx)

handler.command = ['genshin-area']
handler.help = ['genshin-area']
handler.tags = ['wiki']

export default handler
