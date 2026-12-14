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

  const redeemcode = rpgCmd(['redeemcode'], async (A) => {
      const { reply, args, sender, XReaction } = A
      await XReaction()

      const code = args[0]
      if (!code) return reply('Codenya')
      if (code !== code.toLowerCase()) return reply('*Code Redeem* wajib huruf kecil semua!')

      const settings = codes(A)
      if (settings.hadiahkadaluwarsa.includes(code)) return reply('*Code* tersebut sudah digunakan!')
      const index = settings.hadiah.indexOf(code)
      if (index < 0) return reply('*Code* tidak valid!')

      settings.hadiahkadaluwarsa.push(code)
      settings.hadiah.splice(index, 1)

      const bonus = A.randomNumber(10, 20)
      const user = A.botUser()
      user.limit = (Number(user.limit) || 0) + bonus
      A.saveBot()

      return reply(`Selamat kepada @${sender.split('@')[0]} 🎉\n\nkamu mendapatkan *${bonus} Limit* dari *Code Redeem "${code}"*`)
  }, { tags: 'economy', desc: 'Tukar code hadiah jadi limit' })


  const rbPlugin = oneCommand(redeemcode, 'redeemcode')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/redeemcode", feature)

let handler = (m, ctx) => rbRun("user/redeemcode", m, ctx)

handler.command = ['redeemcode']
handler.help = ['redeemcode']
handler.tags = ['economy']
handler.description = 'Tukar code hadiah jadi limit'

export default handler
