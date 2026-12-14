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

  const TTL = 10 * 60 * 1000
  const sessions = () => (global.__jpmPilih ||= {})

  let handler = async (m, { sock, sender, jid, command, text, reply, isOwner }) => {
      if (command === 'jpmpilih') {
          const groups = await jpmGroups(sock)
          if (!groups.length) return reply('❌ Bot tidak berada di grup manapun.')

          sessions()[sender] = { step: 'nomor', chat: jid, groups: groups.map(g => ({ id: g.id, name: g.subject || g.id })), at: Date.now() }
          const rows = groups.map((g, i) => `*${i + 1}.* ${g.subject || g.id}`).join('\n')
          return reply(`*▢ JPM PILIH GRUP*\n• Total : ${groups.length} grup\n• Balas nomor grup, pisah titik/koma. Contoh: *1.2.3* atau *1,2,3*\n• Ketik *batal* untuk membatalkan\n\n${rows}`)
      }

      if (!isOwner) return false
      const st = sessions()[sender]
      if (!st || st.chat !== jid) return false
      if (Date.now() - st.at > TTL) { delete sessions()[sender]; return false }

      const input = (text || '').trim()
      if (/^(batal|cancel)$/i.test(input)) {
          delete sessions()[sender]
          return reply('✅ JPM pilih dibatalkan.')
      }

      if (st.step === 'nomor') {
          if (!/^[\d\s.,]+$/.test(input)) return false
          const picked = [...new Set(input.split(/[.,\s]+/).map(v => parseInt(v) - 1))]
              .filter(i => i >= 0 && i < st.groups.length)
              .map(i => st.groups[i])
          if (!picked.length) return reply('❌ Nomor tidak valid. Coba lagi.')

          sessions()[sender] = { ...st, step: 'pesan', picked, at: Date.now() }
          const names = picked.map((g, i) => `*${i + 1}.* ${g.name}`).join('\n')
          return reply(`*▢ GRUP DIPILIH*\n• Total : ${picked.length} grup\n\n${names}\n\n📝 Sekarang kirim pesan yang ingin di-broadcast (teks, atau foto/video dengan caption):`)
      }

      if (st.step === 'pesan') {
          delete sessions()[sender]
          const media = await getMedia(m)
          const delay = jpmCfg().delayJpm
          await reply(`*▢ JPM DIMULAI*\n• Target : ${st.picked.length} grup\n• Delay : ${delay}ms`)

          const { ok, fail } = await jpmLoop(st.picked, delay, g =>
              sock.sendMessage(g.id, media ? mediaContent(media, input) : { text: input }))

          return reply(`*▢ JPM SELESAI*\n• Berhasil : ${ok} grup\n• Gagal : ${fail} grup`)
      }

      return false
  }

  handler.command = ['jpmpilih']
  handler.customPrefix = /^[\s\S]+/
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/jpmpilih", feature)

let handler = (m, ctx) => rbRun("jpm/jpmpilih", m, ctx)

handler.command = ['jpmpilih']
handler.tags = ['jpm']
handler.owner = true
handler.customPrefix = {  }

export default handler
