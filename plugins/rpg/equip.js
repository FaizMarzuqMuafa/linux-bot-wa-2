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
  const cmdEquip = rpgCmd(["equip"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text) return reply('Ketik nama item yang ingin kamu equip.')

                let user = rpgDb[sender]
                let index = user.inv.findIndex(item => String(item).toLowerCase() === text.toLowerCase())
                if (index === -1) return reply('Item tidak ditemukan di inventory kamu.')

                let item = String(user.inv[index])
                let tipe = /pedang|belati|busur|tombak|kapak|tongkat|sword|bow|dagger|axe|staff/i.test(item) ? 'weapon'
                  : /armor|baju|perisai|zirah|helm|jubah|shield/i.test(item) ? 'armor' : null
                if (!tipe) return reply('Item ini tidak bisa di-equip.')

                user.inv.splice(index, 1)
                if (user[tipe]) user.inv.push(user[tipe])
                user[tipe] = item
                saveRpg()
                reply(`✅ ${item} berhasil dipasang!`)
              }
              break
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdEquip, 'equip')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/equip", feature)

let handler = (m, ctx) => rbRun("rpg/equip", m, ctx)

handler.command = ['equip']
handler.help = ['equip']
handler.tags = ['rpg']

export default handler
