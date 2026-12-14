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
  const cmdTrade = rpgCmd(["trade"], async (A) => {
      const { initRpgUser, sender, pushname, m, reply, rpgDb, text, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!m.quoted) {
                  reply(`reply pesan target trade.\nFormat: *trade itemnamanya* atau *trade 500* (koin)`)
                  break
                }

                let targetId = m.quoted.sender
                initRpgUser(targetId)
                let user = rpgDb[sender]
                let target = rpgDb[targetId]

                if (!text) {
                  reply(`Ketik item atau jumlah koin yang ingin kamu kirim.`)
                  break
                }

                let jumlah = parseInt(text)
                if (!isNaN(jumlah)) {
                  if (user.coin < jumlah) {
                    reply(`Uangmu tidak cukup!`)
                    break
                  }
                  user.coin -= jumlah
                  target.coin += jumlah
                  saveRpg()
                  reply(`✅ Kamu mengirim ${jumlah} 💰 ke ${target.name}`)
                } else {
                  let idx = user.inv.findIndex(i => i === text)
                  if (idx === -1) {
                    reply(`Kamu tidak punya item *${text}*`)
                    break
                  }
                  user.inv.splice(idx, 1)
                  target.inv.push(text)
                  saveRpg()
                  reply(`🎁 Kamu memberikan *${text}* ke ${target.name}`)
                }

                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdTrade, 'trade')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/trade", feature)

let handler = (m, ctx) => rbRun("rpg/trade", m, ctx)

handler.command = ['trade']
handler.help = ['trade']
handler.tags = ['rpg']

export default handler
