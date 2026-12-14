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
import { rpgCmd, cryptoRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["crypto-watchadd"], (A) => cryptoRun(A, 'watchadd'), { tags: 'rpg' })


  const rbPlugin = oneCommand(cmd, 'crypto-watchadd')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/crypto-watchadd", feature)

let handler = (m, ctx) => rbRun("rpg/crypto-watchadd", m, ctx)

handler.command = ['crypto-watchadd']
handler.help = ['crypto-watchadd']
handler.tags = ['rpg']

export default handler
