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
  const cmdGensWildlife = rpgCmd(["genshin-wildlife"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} snowboar*\nHarap berikan nama binatang liar.`);
                try {
                  let result = await genshindb.wildlife(text);
                  if (result) {
                    let response = `*Binatang Liar Ditemukan: ${result.name}*\n\n` + `_${result.description || "Data tidak tersedia"}_\n\n` + `*Rarity:* ${result.rarity || "Data tidak tersedia"}\n` + `*Habitat:* ${result.habitat || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Binatang liar tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.wildlife("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Binatang liar yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensWildlife, 'genshin-wildlife')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-wildlife", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-wildlife", m, ctx)

handler.command = ['genshin-wildlife']
handler.help = ['genshin-wildlife']
handler.tags = ['wiki']

export default handler
