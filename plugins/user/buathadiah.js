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
import crypto from 'crypto'
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const MAX_BUAT = 100

  function codes(A) {
      const settings = A.botStore().settings
      if (!Array.isArray(settings.hadiah)) settings.hadiah = []
      if (!Array.isArray(settings.hadiahkadaluwarsa)) settings.hadiahkadaluwarsa = []
      return settings
  }

  const buathadiah = rpgCmd(['buathadiah'], async (A) => {
      const { reply, args } = A
      const jumlah = Number(args[0])
      if (!Number.isInteger(jumlah) || jumlah < 1) return reply('Jumlah Kode Hadiah')
      if (jumlah > MAX_BUAT) return reply(`Maksimal ${MAX_BUAT} code sekali buat.`)

      const { hadiah } = codes(A)
      const baru = []
      for (let i = 0; i < jumlah; i++) {
          const code = crypto.randomBytes(4).toString('hex')
          hadiah.push(code)
          baru.push(code)
      }
      A.saveBot()

      let teks = '\n'
      for (const e of baru) teks += `◦ ${e}\n`
      return reply(teks)
  }, { tags: 'economy', desc: 'Buat code hadiah (owner)', owner: true })


  const rbPlugin = oneCommand(buathadiah, 'buathadiah')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/buathadiah", feature)

let handler = (m, ctx) => rbRun("user/buathadiah", m, ctx)

handler.command = ['buathadiah']
handler.help = ['buathadiah']
handler.tags = ['economy']
handler.description = 'Buat code hadiah (owner)'
handler.owner = true

export default handler
