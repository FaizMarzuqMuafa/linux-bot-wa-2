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
  const fmt = (ms) => { const t = Math.floor(ms / 10), cs = String(t % 100).padStart(2, '0'), s = Math.floor(t / 100), ss = String(s % 60).padStart(2, '0'), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60; return `${hh ? hh + ':' + String(mm).padStart(2, '0') : Math.floor(s / 60)}:${ss}.${cs}` }
  const spec = {
    name: 'stopwatch', alias: [], category: 'tools', noLimit: true, cmds: ['stopwatch'],
    desc: 'Stopwatch pribadi dengan lap: start, lap, stop, cek',
    run: async ({ m, args, prefix, reply }) => {
      const sub = (args[0] || 'cek').toLowerCase(), sw = K.get(m.sender, 'stopwatch', null)
      if (['start', 'mulai', 'go'].includes(sub)) {
        if (sw) return reply(`☾ Stopwatch sudah berjalan: *${fmt(Date.now() - sw.start)}*\n_${prefix}stopwatch stop untuk berhenti_`)
        K.set(m.sender, 'stopwatch', { start: Date.now(), laps: [] }); return reply(`☾ ${B('STOPWATCH')} dimulai.\n_${prefix}stopwatch lap • ${prefix}stopwatch stop_`)
      }
      if (!sw) return reply(`Stopwatch belum jalan. Mulai: ${prefix}stopwatch start`)
      const el = Date.now() - sw.start
      if (['lap', 'split'].includes(sub)) {
        if (sw.laps.length >= 50) return reply('✕ Maksimal 50 lap.')
        sw.laps.push(el); K.set(m.sender, 'stopwatch', sw)
        return reply(`☾ ${B('LAP')} ${sw.laps.length}\n┣ Total : ${fmt(el)}\n┗ Lap : +${fmt(el - (sw.laps[sw.laps.length - 2] || 0))}`)
      }
      if (['stop', 'berhenti', 'selesai'].includes(sub)) {
        K.set(m.sender, 'stopwatch', null)
        let t = `☾ ${B('STOPWATCH SELESAI')}\n\nWaktu total: *${fmt(el)}*`
        if (sw.laps.length) { const d = sw.laps.map((l, i) => l - (sw.laps[i - 1] || 0)); t += `\n\n` + sw.laps.map((l, i) => `${i + 1}. ${fmt(l)} (+${fmt(d[i])})`).join('\n') + `\n\nTercepat: lap ${d.indexOf(Math.min(...d)) + 1}` }
        return reply(t)
      }
      return reply(`☾ Berjalan: *${fmt(el)}* (${sw.laps.length} lap)`)
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/stopwatch", feature)

let handler = (m, ctx) => rbRun("tools/stopwatch", m, ctx)

handler.command = ['stopwatch']
handler.help = ['stopwatch']
handler.tags = ['tools']
handler.description = 'Stopwatch pribadi dengan lap: start, lap, stop, cek'

export default handler
