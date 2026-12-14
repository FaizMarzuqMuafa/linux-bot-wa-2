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
import { asisten as K } from '../../lib/security/access-control.js'
import { B } from '../../lib/security/access-control.js'
import { fromSpec } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const SAT = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'], BESAR = ['', 'ribu', 'juta', 'miliar', 'triliun', 'kuadriliun']
  function tiga(n) {
    const s = [], r = Math.floor(n / 100), sisa = n % 100
    if (r) s.push(r === 1 ? 'seratus' : SAT[r] + ' ratus')
    if (sisa) { if (sisa < 12) s.push(SAT[sisa]); else if (sisa < 20) s.push(SAT[sisa - 10] + ' belas'); else s.push(SAT[Math.floor(sisa / 10)] + ' puluh' + (sisa % 10 ? ' ' + SAT[sisa % 10] : '')) }
    return s.join(' ')
  }
  function terbilang(str) {
    const c = String(str).replace(/^0+(?=\d)/, ''); if (!/^\d+$/.test(c)) return null; if (c === '0') return 'nol'
    const g = []; for (let i = c.length; i > 0; i -= 3) g.unshift(+c.slice(Math.max(0, i - 3), i)); if (g.length > BESAR.length) return null
    const out = []; g.forEach((v, i) => { const idx = g.length - 1 - i; if (!v) return; out.push(idx === 1 && v === 1 ? 'seribu' : tiga(v) + (BESAR[idx] ? ' ' + BESAR[idx] : '')) })
    return out.join(' ').trim()
  }
  const spec = {
    name: 'terbilang', alias: [], category: 'convert', noLimit: true, cmds: ['terbilang'],
    desc: 'Ubah angka jadi kata bahasa Indonesia (kwitansi, surat)',
    run: async ({ m, text, prefix, reply }) => {
      const num = K.parseNominal(text || K.quotedText(m))
      if (!Number.isFinite(num) || num < 0) return reply(`☾ ${B('TERBILANG')}\n${prefix}terbilang <angka>\nContoh: ${prefix}terbilang 1250000  atau  ${prefix}terbilang 3,5jt`)
      if (num > 9e15) return reply('✕ Angka terlalu besar (maks 9 kuadriliun).')
      const [ip, dec] = num.toFixed(2).split('.'); let kata = terbilang(ip); if (!kata) return reply('✕ Angka tidak valid.')
      if (+dec) kata += ' koma ' + [...dec.replace(/0+$/, '')].map(d => d === '0' ? 'nol' : SAT[+d]).join(' ')
      return reply(`☾ ${B('TERBILANG')}\n\n${num.toLocaleString('id-ID')}\n\n*${kata[0].toUpperCase() + kata.slice(1)}*${+dec ? '' : ' rupiah'}`)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("convert/terbilang", feature)

let handler = (m, ctx) => rbRun("convert/terbilang", m, ctx)

handler.command = ['terbilang']
handler.help = ['terbilang']
handler.tags = ['convert']
handler.description = 'Ubah angka jadi kata bahasa Indonesia (kwitansi, surat)'

export default handler
