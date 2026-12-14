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
        const ST = require('../../lib/style')
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const H = (t) => `${ST.B(t)}\n━━━━━━━━━━━━━━━━━━━━\n`

        const SUIT = { batu: 'Batu', gunting: 'Gunting', kertas: 'Kertas' }
        const WIN = { batu: 'gunting', gunting: 'kertas', kertas: 'batu' }
        const FACE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']
        const BALL = ['Tentu saja.', 'Sangat mungkin.', 'Tanda-tandanya mengarah ke ya.', 'Bisa jadi.', 'Tanya lagi nanti.', 'Belum jelas, coba lagi.', 'Jangan terlalu berharap.', 'Jawabanku tidak.', 'Sangat diragukan.', 'Takdir berkata lain.']

        module.exports = {
          name: 'suit', alias: ['koin', 'pilih', 'tanya'],
          category: 'fun', cmds: ['suit', 'koin', 'pilih', 'tanya'],
          desc: 'Mini hiburan: suit lawan bot, dadu, koin, pilih acak, bola ajaib',
          run: async ({ reply, text, command, prefix }) => {
            const t = String(text || '').trim()
            if (command === 'suit') {
              const me = t.toLowerCase()
              if (!SUIT[me]) return reply(`Pilih: batu, gunting, atau kertas.\nContoh: ${prefix}suit batu`)
              const bot = pick(Object.keys(SUIT))
              const res = me === bot ? 'SERI' : WIN[me] === bot ? 'KAMU MENANG' : 'BOT MENANG'
              return reply(`${H('SUIT')}Kamu : ${SUIT[me]}\nBot  : ${SUIT[bot]}\n\n*${res}*`)
            }
            if (command === 'dadu') {
              const n = Math.min(6, Math.max(1, parseInt(t) || 1)), r = Array.from({ length: n }, () => Math.floor(Math.random() * 6))
              return reply(`${H('DADU')}${r.map(x => FACE[x]).join(' ')}\nHasil: ${r.map(x => x + 1).join(' + ')}${n > 1 ? ' = *' + r.reduce((a, b) => a + b + 1, 0) + '*' : ''}`)
            }
            if (command === 'koin') return reply(`${H('KOIN')}Hasil: *${Math.random() < 0.5 ? 'GAMBAR' : 'ANGKA'}*`)
            if (command === 'pilih') {
              const opts = t.split(/[|,]/).map(x => x.trim()).filter(Boolean)
              if (opts.length < 2) return reply(`Beri minimal dua pilihan, pisahkan dengan | atau koma.\nContoh: ${prefix}pilih makan | tidur | main`)
              return reply(`${H('PILIH')}Dari ${opts.length} pilihan, bot memilih:\n*${pick(opts)}*`)
            }
            if (command === 'tanya') {
              if (!t) return reply(`Tulis pertanyaannya.\nContoh: ${prefix}tanya apakah besok hujan?`)
              return reply(`${H('BOLA AJAIB')}${t}\n\n*${pick(BALL)}*`)
            }
          },
        }
    }

const libs = {
    style: (module) => {
        const B = (t) => String(t ?? '').replace(/[A-Za-z0-9]/g, (c) => {
            const k = c.charCodeAt(0)
            return String.fromCodePoint(k >= 97 ? 0x1D41A + k - 97 : k >= 65 ? 0x1D400 + k - 65 : 0x1D7CE + k - 48)
        })
        const plain = (t) => String(t ?? '').normalize('NFKC').replace(/[\u{13000}-\u{1342F}]/gu, '').replace(/\s+/g, ' ').trim()
        const cut = (t, n) => { const a = Array.from(String(t ?? '')); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('') }
        module.exports = { B, plain, cut, fx: (t) => t, ancientize: (t) => t, content: (c) => c, on: () => false }
    },
}

dioRegister("fun/acak", feature, libs)

let handler = (m, ctx) => dioRun("fun/acak", m, ctx)

handler.command = ['koin', 'pilih', 'tanya']
handler.help = ["koin", "pilih", "tanya"]
handler.tags = ['fun']

const __plugin = handler

export default oneCommand(__plugin, 'acak', { as: 'koin' })
