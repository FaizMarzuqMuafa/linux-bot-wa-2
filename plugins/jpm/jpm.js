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
import { jpmGroups, jpmCfg, jpmLoop, getMedia, mediaContent } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, example }) => {
      const media = await getMedia(m)
      if (!text && !media) return example('pesan broadcast  (atau reply foto/video + caption)')

      const groups = await jpmGroups(sock)
      const delay = jpmCfg().delayJpm
      await reply(`*▢ PROSES JPM*\n• Total grup : ${groups.length}\n• Tipe : ${media ? 'Media + Teks' : 'Teks'}\n• Delay : ${delay}ms`)

      const { ok, fail } = await jpmLoop(groups, delay, g =>
          sock.sendMessage(g.id, media ? mediaContent(media, text) : { text }))

      return reply(`*▢ JPM SELESAI*\n• Berhasil : ${ok} grup\n• Gagal : ${fail} grup`)
  }

  handler.command = ['jpm']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/jpm", feature)

let handler = (m, ctx) => rbRun("jpm/jpm", m, ctx)

handler.command = ['jpm']
handler.tags = ['jpm']
handler.owner = true

export default handler
