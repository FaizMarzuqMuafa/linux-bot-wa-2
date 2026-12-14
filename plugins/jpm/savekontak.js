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
import { getMeta } from '../../lib/platform/whatsapp/client.js'
import { memberJids, sendVcf } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, text, reply, example }) => {
      const nama = String(text || '').trim()
      if (!nama) return example('CustomerList  (nama dasar kontak, hasilnya "CustomerList - 1", "CustomerList - 2", ...)')

      const meta = await getMeta(sock, jid, true)
      const members = await memberJids(sock, meta)
      if (!members.length) return reply('❌ Tidak ada kontak yang bisa disimpan di grup ini.')

      await sendVcf(sock, m.sender, members, {
          fileName: `${nama}_${members.length}kontak`,
          nameOf: (_, i) => `${nama} - ${i + 1}`,
          caption: `*▢ KONTAK DISIMPAN*\n• Nama : ${nama}\n• Total : ${members.length} kontak\n• Grup : ${meta.subject || '-'}`
      })

      return reply(`*▢ SAVE KONTAK*\n• Total : ${members.length} kontak\n• Status : File VCF dikirim ke chat pribadi`)
  }

  handler.command = ['savekontak', 'svkontak', 'savecontact']
  handler.tags = ['jpm']
  handler.owner = true
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("jpm/savekontak", feature)

let handler = (m, ctx) => rbRun("jpm/savekontak", m, ctx)

handler.command = ['savekontak', 'svkontak', 'savecontact']
handler.tags = ['jpm']
handler.owner = true
handler.group = true

export default handler
