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
  const cmd = rpgCmd(["crypto-watchdel"], (A) => cryptoRun(A, 'watchdel'), { tags: 'rpg' })


  const rbPlugin = oneCommand(cmd, 'crypto-watchdel')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/crypto-watchdel", feature)

let handler = (m, ctx) => rbRun("rpg/crypto-watchdel", m, ctx)

handler.command = ['crypto-watchdel']
handler.help = ['crypto-watchdel']
handler.tags = ['rpg']

export default handler
