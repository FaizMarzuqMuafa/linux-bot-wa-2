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
  const cmdLoot = rpgCmd(["loot"], async (A) => {
      const { initRpgUser, sender, pushname, m, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!m.quoted) return reply(`reply ke pesan musuh yang mati.`)
                let target = m.quoted.sender
                initRpgUser(target)

                let musuh = rpgDb[target]
                if (musuh.hp > 0) return reply(`🎯 Target masih hidup.`)

                if (musuh.inv.length === 0) return reply(`📭 Tidak ada barang untuk di-loot.`)

                let ambil = musuh.inv.splice(0, 1)[0]
                rpgDb[sender].inv.push(ambil)
                saveRpg()
                reply(`💰 Kamu berhasil mengambil *${ambil}* dari musuh.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdLoot, 'loot')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/loot", feature)

let handler = (m, ctx) => rbRun("rpg/loot", m, ctx)

handler.command = ['loot']
handler.help = ['loot']
handler.tags = ['rpg']

export default handler
