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
import { fromSpec } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const LAT = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ')
  const IND = 'aplikasi ini dibuat untuk membantu pengguna menyelesaikan pekerjaan dengan cepat dan mudah setiap fitur dirancang sederhana namun tetap lengkap sehingga tim dapat bekerja lebih efisien data tersimpan aman dan dapat diakses kapan saja melalui berbagai perangkat desain yang bersih membuat tampilan nyaman dilihat laporan dihasilkan otomatis agar keputusan bisa diambil secara tepat pelanggan mendapat pengalaman terbaik dari awal hingga akhir'.split(' ')
  const pick = (a) => a[Math.floor(Math.random() * a.length)]
  const sentence = (w) => { const s = Array.from({ length: 7 + Math.floor(Math.random() * 9) }, () => pick(w)); s[0] = s[0][0].toUpperCase() + s[0].slice(1); return s.join(' ') + '.' }
  const spec = {
    name: 'lorem', alias: [], category: 'tools', noLimit: true, cmds: ['lorem'],
    desc: 'Teks dummy Lorem Ipsum (tambah "id" untuk versi Indonesia), 1–5 paragraf',
    run: async ({ args, reply }) => {
      const a = args.map(x => x.toLowerCase()), id = a.includes('id') || a.includes('indo')
      const n = Math.min(5, Math.max(1, parseInt(a.find(x => /^\d+$/.test(x)), 10) || 1)), w = id ? IND : LAT
      return reply(Array.from({ length: n }, (_, i) => { const s = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => sentence(w)); if (!id && i === 0) s[0] = 'Lorem ipsum dolor sit amet, ' + s[0][0].toLowerCase() + s[0].slice(1); return s.join(' ') }).join('\n\n'))
    },
  }

  const rbPlugin = fromSpec(spec)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tools/lorem", feature)

let handler = (m, ctx) => rbRun("tools/lorem", m, ctx)

handler.command = ['lorem']
handler.help = ['lorem']
handler.tags = ['tools']
handler.description = 'Teks dummy Lorem Ipsum (tambah "id" untuk versi Indonesia), 1–5 paragraf'

export default handler
