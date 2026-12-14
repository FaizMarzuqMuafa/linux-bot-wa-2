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
  const cmdGensTalents = rpgCmd(["genshin-talents"], async (A) => {
      const { isBan, XRB, XReaction, text, reply, kaguya } = A
      const genshindb = await A.loadGenshin().catch(() => null)
      if (!genshindb) return A.reply('Modul *genshin-db* belum terpasang. Jalankan: npm i genshin-db')
      switch (0) {
          default:
              {
              if (isBan) return XRB()
              await XReaction()
                if (!text) return reply(`Contoh: *${kaguya} diluc*\nHarap berikan nama karakter untuk mencari bakatnya.`);
                try {
                  let result = await genshindb.talents(text);
                  if (result && result.length > 0) {
                    let response = `*Bakat ditemukan untuk karakter ${text}:*\n\n`;
                    result.forEach((talent, index) => {
                      response += `*${index + 1}. ${talent.name}*\n`;
                      response += `_${talent.description || "Deskripsi tidak tersedia"}_\n\n`;
                      response += `*Jenis:* ${talent.type || "Data tidak tersedia"}\n`;
                      response += `*Element:* ${talent.element || "Data tidak tersedia"}\n\n`;
                    });
                    reply(response);
                  } else {
                   reply(`Bakat untuk karakter '${text}' tidak ditemukan.`);
                  }
                } catch (error) {
                  console.error(error);
                  reply(`*Tidak Ditemukan*\n\n*Bakat untuk karakter '${text}' tidak ditemukan.`);
                }
              };
              break
      }
  }, { tags: 'wiki' })


  const rbPlugin = oneCommand(cmdGensTalents, 'genshin-talents')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("wiki/genshin-talents", feature)

let handler = (m, ctx) => rbRun("wiki/genshin-talents", m, ctx)

handler.command = ['genshin-talents']
handler.help = ['genshin-talents']
handler.tags = ['wiki']

export default handler
