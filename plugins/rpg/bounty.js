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
  const cmdBounty = rpgCmd(["bounty"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text) return reply('Gunakan: bounty @user jumlah')
                let [mention, jumlah] = text.split(' ')
                if (!mention || isNaN(jumlah)) return reply('Format salah. Contoh: bounty @target 1000')
                rpgDb.bounty ||= {}
                rpgDb.bounty[mention] = parseInt(jumlah)
                saveRpg()
                reply(`💰 Kamu pasang buronan ${mention} sebesar ${jumlah} coin!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdBounty, 'bounty')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/bounty", feature)

let handler = (m, ctx) => rbRun("rpg/bounty", m, ctx)

handler.command = ['bounty']
handler.help = ['bounty']
handler.tags = ['rpg']

export default handler
