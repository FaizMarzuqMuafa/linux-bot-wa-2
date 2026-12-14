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
  const cmdGensGiconstellation = rpgCmd(["genshin-constellation"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} diluc*\nHarap berikan nama karakter untuk mencari konstelasinya.`);
                try {
                  let result = await genshindb.constellations(text);
                  if (result && result.length > 0) {
                    let response = `*Konstelasi ditemukan untuk karakter ${text}:*\n\n`;
                    result.forEach((constellation, index) => {
                      response += `*${index + 1}. ${constellation.name}*\n`;
                      response += `_${constellation.effect}_\n\n`;
                      response += `*Unlock At:* C${constellation.unlock || "Data tidak tersedia"}`;
                      if (index < result.length - 1) response += "\n\n";
                    });
                    reply(response);
                  } else {
                    reply(`Konstelasi untuk karakter '${text}' tidak ditemukan.`);
                  }
                } catch (error) {
                  console.error(error);
                  reply(`*Tidak Ditemukan*\n\n*Konstelasi untuk karakter '${text}' tidak ditemukan.`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensGiconstellation, 'genshin-constellation')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-constellation", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-constellation", m, ctx)

handler.command = ['genshin-constellation']
handler.help = ['genshin-constellation']
handler.tags = ['wiki']

export default handler
