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
  const cmdAtmall = rpgCmd(["atmall"], async (A) => {
      const { rpgDb, fmt, reply } = A
      switch (0) {
          default:
              {
                const ranking = Object.entries(rpgDb)
                  .map(([id,u]) => ({ id, bank: (u&&u.bank)||0, name: (u&&u.name)||id.split('@')[0] }))
                  .sort((a,b)=>b.bank-a.bank)
                  .slice(0, 10)

                const teks = `🏦 *ATMALL LEADERBOARD*\n\n` +
                  (ranking.length
                    ? ranking.map((u,i)=> `${i+1}. ${u.name} → ${fmt(u.bank)} coin`).join('\n')
                    : 'Belum ada data.')

                return reply(teks)
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdAtmall, 'atmall')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/atmall", feature)

let handler = (m, ctx) => rbRun("rpg/atmall", m, ctx)

handler.command = ['atmall']
handler.help = ['atmall']
handler.tags = ['rpg']

export default handler
