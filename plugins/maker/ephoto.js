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


const feature = async ({ rbG, rbLib }) => {


  const EFFECTS = [
      'glitchtext',
      'writetext',
      'advancedglow',
      'typographytext',
      'pixelglitch',
      'neonglitch',
      'flagtext',
      'flag3dtext',
      'deletingtext',
      'blackpinkstyle',
      'glowingtext',
      'underwatertext',
      'logomaker',
      'cartoonstyle',
      'papercutstyle',
      'watercolortext',
      'effectclouds',
      'blackpinklogo',
      'gradienttext',
      'summerbeach',
      'luxurygold',
      'multicoloredneon',
      'sandsummer',
      'galaxywallpaper',
      '1917style',
      'makingneon',
      'royaltext',
      'freecreate',
      'galaxystyle',
      'amongustext',
      'rainytext',
      'lighteffects',
  ]

  let handler = async (m, { reply, prefix }) => {
      const list = EFFECTS.map(e => `• \`${prefix}${e}\``).join('\n')

      return reply(
          `🎨 *ᴇᴘʜᴏᴛᴏ ᴇꜰꜰᴇᴄᴛs*\n\n` +
          `> Buat efek text keren!\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴀꜰᴛᴀʀ ᴇꜰᴇᴋ* 」\n${list}\n╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `> *Contoh:* ${prefix}glitchtext Ourin-AI`
      )
  }

  handler.help = ['ephoto']
  handler.tags = ['ephoto']
  handler.command = ['ephoto']

  handler.native = true
  return handler
}

rbRegister("maker/ephoto", feature)

let handler = (m, ctx) => rbRun("maker/ephoto", m, ctx)

handler.command = ['ephoto']
handler.help = ['ephoto']
handler.tags = ['ephoto']

export default handler
