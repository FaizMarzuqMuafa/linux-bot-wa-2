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
import { jpmCfg, jpmStartJob, getMedia, sendGroupStatus } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, text, reply, example }) => {
      const media = await getMedia(m, ['image', 'video', 'audio'])
      const caption = text || media?.caption || m.quoted?.text || ''
      if (!caption && !media) return example('teks  (atau reply foto/video/audio)')

      const delay = jpmCfg().delayAutoSwgc
      await reply(`*▢ AUTO SWGC AKTIF*\n• Grup : ${jid}\n• Interval : setiap ${delay / 1000} detik\n\nHentikan dengan *stopswgc*`)

      jpmStartJob('autoSwgc', delay, async () => {
          await sendGroupStatus(sock, jid, { text: caption, media })
      })
  }

  handler.command = ['autoswgc']
  handler.tags = ['jpm']
  handler.owner = true
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("jpm/autoswgc", feature)

let handler = (m, ctx) => rbRun("jpm/autoswgc", m, ctx)

handler.command = ['autoswgc']
handler.tags = ['jpm']
handler.owner = true
handler.group = true

export default handler
