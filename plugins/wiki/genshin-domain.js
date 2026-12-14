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
  const cmdGensDomain = rpgCmd(["genshin-domain"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} valley of remembrance*\nHarap berikan nama domain.`);
                try {
                  let result = await genshindb.domains(text);
                  if (result) {
                    let response = `*Domain Ditemukan: ${result.name}*\n\n`;
                    response += `_${result.description}_\n\n`;
                    response += `*Area:* ${result.area || "Data tidak tersedia"}\n`;
                    response += `*Level:* ${result.level || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply("Domain tidak ditemukan.");
                  }
                } catch (error) {
                  console.error(error);
                  let available = await genshindb.domains("names", {
                    matchCategories: true
                  });
                  reply(`*Tidak Ditemukan*\n\n*Domain yang tersedia:* ${available.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensDomain, 'genshin-domain')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-domain", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-domain", m, ctx)

handler.command = ['genshin-domain']
handler.help = ['genshin-domain']
handler.tags = ['wiki']

export default handler
