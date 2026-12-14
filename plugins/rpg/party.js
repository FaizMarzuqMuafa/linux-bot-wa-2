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
  const cmdParty = rpgCmd(["party"], async (A) => {
      const { initRpgUser, sender, pushname, text, rpgDb, reply, m } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                global.partyList = global.partyList || {}

                if (!text) {
                  let party = global.partyList[sender] || []
                  let daftar = party.map((id, i) => `${i + 1}. ${rpgDb[id]?.name || 'Tidak dikenal'}`).join('\n') || 'Belum ada anggota.'
                  reply(`👥 *PARTY-MU:*\n${daftar}`)
                  break
                }

                if (m.quoted) {
                  let target = m.quoted.sender
                  initRpgUser(target)
                  global.partyList[sender] ||= []
                  if (!global.partyList[sender].includes(target)) {
                    global.partyList[sender].push(target)
                    reply(`✅ ${rpgDb[target].name} telah ditambahkan ke party-mu.`)
                  } else {
                    reply(`⚠️ Player sudah ada di party.`)
                  }
                  break
                }

                reply(`reply ke player yang ingin kamu ajak ke party.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdParty, 'party')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/party", feature)

let handler = (m, ctx) => rbRun("rpg/party", m, ctx)

handler.command = ['party']
handler.help = ['party']
handler.tags = ['rpg']

export default handler
