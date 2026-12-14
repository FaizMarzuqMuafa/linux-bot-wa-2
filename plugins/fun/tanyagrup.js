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

import { dioRun, dioRegister } from '../../lib/core/plugin-engine.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = (module, exports, require) => {
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const num = (j) => String(j).split('@')[0].split(':')[0]

        module.exports = {
          name: 'siapa', alias: ['siapayang'], category: 'fun', group: true,
          desc: 'Pilih anggota grup acak untuk sebuah pertanyaan',
          run: async ({ sock, m, text, prefix, reply, groupMetadata }) => {
            if (!text) return reply(`❓ Contoh: ${prefix}siapa yang paling sering telat`)
            const ids = ((groupMetadata && groupMetadata.participants) || []).map(p => p.jid || p.id).filter(Boolean)
            if (!ids.length) return reply('❌ Daftar anggota grup tidak terbaca.')
            const w = pick(ids)
            await sock.sendMessage(m.chat, { text: `🎯 *${text.trim()}*\n\nJawabannya: @${num(w)}`, mentions: [w] }, { quoted: m })
          },
        }
    }

dioRegister("fun/tanyagrup", feature)

let handler = (m, ctx) => dioRun("fun/tanyagrup", m, ctx)

handler.command = ['siapa', 'siapayang']
handler.hide = ["siapayang"]
handler.help = ["siapa"]
handler.tags = ['fun']
handler.group = true

const __plugin = handler

export default oneCommand(__plugin, 'tanyagrup', { subs: false })
