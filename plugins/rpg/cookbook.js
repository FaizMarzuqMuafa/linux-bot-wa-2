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
  const cmdCookbook = rpgCmd(["cookbook"], async (A) => {
      const { reply } = A
      switch (0) {
          default:
              {
                reply(`📖 *Resep Masakan:*\n- supikan = ikan (hasil .fish) + air (gratis)\n- nasiherba = nasi (gandum hasil .farm) + herba (hasil .forage)\n\nMasak dengan: *.cook <nama resep>*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdCookbook, 'cookbook')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/cookbook", feature)

let handler = (m, ctx) => rbRun("rpg/cookbook", m, ctx)

handler.command = ['cookbook']
handler.help = ['cookbook']
handler.tags = ['rpg']

export default handler
