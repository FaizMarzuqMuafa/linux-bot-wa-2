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
  const cmdGensAdvrank = rpgCmd(["genshin-advrank"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                  if (!text || isNaN(parseInt(text))) {
                    return reply(`Masukkan nomor peringkat petualang yang valid. Contoh: *${kaguya} 5*`);
                  }
                  try {
                  let rankNumber = parseInt(text);
                  let result = await genshindb.adventureranks(rankNumber);
                  if (result) {
                    let response = `*Rank Petualang Ditemukan untuk Rank ${rankNumber}:*\n\n`;
                    response += `*Experience:* ${result.exp || "Data tidak tersedia"}\n`;
                    response += `*Reward:* ${result.reward || "Data tidak tersedia"}\n`;
                    response += `*Deskripsi:* ${result.description || "Data tidak tersedia"}`;
                    reply(response);
                  } else {
                    reply(`Rank petualang untuk Rank ${rankNumber} tidak ditemukan.`);
                  }
                } catch (error) {
                  console.error(error);
                  let availableRanks = await genshindb.adventureranks("names");
                  reply(`*Tidak Ditemukan*\n\n*Rank petualang yang tersedia:* ${availableRanks.join(", ")}`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensAdvrank, 'genshin-advrank')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-advrank", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-advrank", m, ctx)

handler.command = ['genshin-advrank']
handler.help = ['genshin-advrank']
handler.tags = ['wiki']

export default handler
