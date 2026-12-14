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
import { jpmGroups, jpmCfg, jpmLoop, getMedia, sendGroupStatus } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, example }) => {
      if (global.__jpmRunning) return reply('❌ Masih ada proses JPM/SWGC yang berjalan. Tunggu selesai atau ketik *stopjpm*.')

      const media = await getMedia(m, ['image', 'video', 'audio'])
      const caption = text || media?.caption || m.quoted?.text || ''
      if (!caption && !media) return example('teks status  (atau reply foto/video/audio)')

      const groups = await jpmGroups(sock)
      if (!groups.length) return reply('❌ Tidak ada grup yang bisa dikirimi status.')

      const delay = jpmCfg().delayJpm
      const tipe = media ? ({ image: 'Foto', video: 'Video', audio: 'Audio' }[media.kind] || 'Media') : 'Teks'
      await reply(
          `*▢ PROSES SWGC ALL*\n` +
          `• Total grup : ${groups.length}\n` +
          `• Tipe : ${tipe}\n` +
          `• Delay : ${delay}ms\n\n` +
          `Hentikan dengan *stopjpm*`
      )

      const { ok, fail } = await jpmLoop(groups, delay, g =>
          sendGroupStatus(sock, g.id, { text: caption, media }))

      return reply(
          `*▢ SWGC ALL SELESAI*\n` +
          `• Total grup : ${groups.length}\n` +
          `• Berhasil : ${ok} grup\n` +
          `• Gagal : ${fail} grup` +
          (ok + fail < groups.length ? `\n• Dilewati (dihentikan) : ${groups.length - ok - fail} grup` : '')
      )
  }

  handler.command = ['swgcall']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/swgcall", feature)

let handler = (m, ctx) => rbRun("jpm/swgcall", m, ctx)

handler.command = ['swgcall']
handler.tags = ['jpm']
handler.owner = true

export default handler
