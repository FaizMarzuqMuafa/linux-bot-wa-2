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
import { jpmGroups, jpmCfg, jpmLoop, getMedia, mediaContent, tagList } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, example }) => {
      const media = await getMedia(m, ['image', 'video', 'document', 'audio'])
      const caption = text || media?.caption || m.quoted?.text || ''
      if (!caption && !media) return example('pesan  (atau kirim/reply foto, video, dokumen, audio)')

      const groups = await jpmGroups(sock)
      const cfg = jpmCfg()
      const delay = cfg.delayJpmTag
      const tipe = media ? media.kind.toUpperCase() + (caption ? ' + Teks' : '') : 'Teks (HideTag)'
      await reply(`*▢ PROSES JPM HIDETAG*\n• Total grup : ${groups.length}\n• Tipe : ${tipe}\n• Delay : ${delay}ms`)

      const { ok, fail } = await jpmLoop(groups, delay, g => {
          const { mentions } = tagList(g)
          return sock.sendMessage(g.id, media ? mediaContent(media, caption, mentions) : { text: caption, mentions })
      })

      return reply(`*▢ JPM HIDETAG SELESAI*\n• Berhasil : ${ok} grup\n• Gagal : ${fail} grup`)
  }

  handler.command = ['jpmht']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/jpmht", feature)

let handler = (m, ctx) => rbRun("jpm/jpmht", m, ctx)

handler.command = ['jpmht']
handler.tags = ['jpm']
handler.owner = true

export default handler
