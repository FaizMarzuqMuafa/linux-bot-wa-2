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
  function codes(A) {
      const settings = A.botStore().settings
      if (!Array.isArray(settings.hadiah)) settings.hadiah = []
      if (!Array.isArray(settings.hadiahkadaluwarsa)) settings.hadiahkadaluwarsa = []
      return settings
  }

  const listhadiah = rpgCmd(['listhadiah'], async (A) => {
      const { reply } = A
      const { hadiah } = codes(A)
      if (hadiah.length < 1) return reply('Tidak ada code hadiah')

      let tek = `*乂 LIST CODE HADIAH*\n\nTotal : *${hadiah.length}*\n\n`
      for (const e of hadiah) tek += ` ◦ ${e}\n`
      return reply(tek)
  }, { tags: 'economy', desc: 'Lihat daftar code hadiah (owner)', owner: true })


  const rbPlugin = oneCommand(listhadiah, 'listhadiah')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/listhadiah", feature)

let handler = (m, ctx) => rbRun("user/listhadiah", m, ctx)

handler.command = ['listhadiah']
handler.help = ['listhadiah']
handler.tags = ['economy']
handler.description = 'Lihat daftar code hadiah (owner)'
handler.owner = true

export default handler
