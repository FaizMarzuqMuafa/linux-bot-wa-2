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
  const cmdGensOutfit = rpgCmd(["genshin-outfit"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} outrider*\nHarap berikan nama kostum atau outfit.`);
                try {
                  let result = await genshindb.outfits(text);
                  if (result) {
                    let response = `*Kostum Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description || "Deskripsi tidak tersedia"}_\n\n`;
                    response += `*Karakter:* ${result.character || "Data tidak tersedia"}`;
                    if (result.url && result.url.modelviewer) {
                      response += `\n_${result.url.modelviewer}_`;
                    }
                    reply(response);
                  } else {
                   reply(`Kostum '${text}' tidak ditemukan.`);
                  }
                } catch (error) {
                  console.error(error);
                  try {
                    let availableOutfits = await genshindb.outfits(text, {
                      matchCategories: true
                    });
                    reply(`*List ${text} outfit :*\n\n- ${availableOutfits.join("\n- ")}`);
                  } catch (error) {
                    console.error(error);
                    let availableOutfits = await genshindb.outfits("names", {
                      matchCategories: true
                    });
                    reply(`*Not Found*\n\n*Available outfits is:*\n${availableOutfits.join(", ")}`);
                  }
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensOutfit, 'genshin-outfit')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-outfit", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-outfit", m, ctx)

handler.command = ['genshin-outfit']
handler.help = ['genshin-outfit']
handler.tags = ['wiki']

export default handler
