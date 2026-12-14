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
import { adapt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m) => {
    let user = global.db.data.users[m.sender]
    if (!user) return

    user.botol = user.botol || 0
    user.kardus = user.kardus || 0
    user.kaleng = user.kaleng || 0
    user.gelas = user.gelas || 0
    user.plastik = user.plastik || 0

    let isi = [
      ['botol', '🧴 Botol'],
      ['kardus', '📦 Kardus'],
      ['kaleng', '🥫 Kaleng'],
      ['gelas', '🥛 Gelas'],
      ['plastik', '🛍️ Plastik']
    ]
    .map(([k, label]) => user[k] > 0 ? `${label}: ${user[k]}` : null)
    .filter(Boolean)
    .join('\n')

    let teks = isi
      ? `📮 *ISI KARUNG KAMU*\n\n${isi}`
      : '📮 Karung kamu masih kosong!'

    m.reply(teks)
  }

  handler.help = ['karung']
  handler.tags = ['rpg']
  handler.command = /^(karung)$/i
  handler.register = true
  handler.group = true
  handler.rpg = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/karung", feature)

let handler = (m, ctx) => rbRun("rpg/karung", m, ctx)

handler.command = ['karung']
handler.help = ['karung']
handler.tags = ['rpg']
handler.group = true

export default handler
