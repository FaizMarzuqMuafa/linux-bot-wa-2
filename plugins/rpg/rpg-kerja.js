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
import { adapt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, args }) => {
  let user = global.db.data.users[m.sender]


  let cooldown = 1800000
  let last = user.lastnguli || 0

  if (new Date - last < cooldown) {
  let sisa = cooldown - (new Date - last)
  let menit = Math.floor(sisa / 60000)
  let detik = Math.floor((sisa % 60000) / 1000)

  return m.reply("⏳ Kamu sudah bekerja\nTunggu ${menit}m ${detik}s lagi")
  }


  const jobs = {
  ojek:{
  name:'Ojek',
  tasks:[
  '🛵 Mengantarkan nenek-nenek ke pasar',
  '🛵 Mengantarkan bocil pulang sekolah',
  '🛵 Mengantarkan cewek pulang kerja',
  '🛵 Mengantarkan gamer FF ke warnet',
  '🛵 Mengantarkan bapak-bapak yang nyasar'
  ],
  events:[
  '⭐ Penumpang memberi tip',
  '😂 Penumpang lupa bayar',
  '😹 Penumpang ngajak selfie',
  '💀 Penumpang kentut di motor',
  '🚨 Kena macet parah'
  ],
  exp:15
  },

  pedagang:{
  name:'Pedagang',
  tasks:[
  '🛒 Menjual gorengan',
  '🛒 Menjual minuman dingin',
  '🛒 Melayani pelanggan',
  '🛒 Membuka diskon besar'
  ],
  events:[
  '💰 Dagangan laris',
  '😂 Pembeli nawar keterlaluan',
  '😹 Bocil kabur belum bayar',
  '⭐ Dapat pelanggan setia'
  ],
  exp:25
  },

  dokter:{
  name:'Dokter',
  tasks:[
  '💉 Menyembuhkan pasien',
  '💉 Memberi resep obat',
  '💉 Menolong pasien darurat'
  ],
  events:[
  '⭐ Pasien berterima kasih',
  '😂 Pasien takut suntik',
  '💀 Pasien pingsan duluan'
  ],
  exp:40
  },

  petani:{
  name:'Petani',
  tasks:[
  '🌾 Menanam padi',
  '🌾 Memanen jagung',
  '🌾 Menyiram tanaman'
  ],
  events:[
  '🌧️ Hujan deras',
  '⭐ Panen melimpah',
  '😂 Dikejar ayam'
  ],
  exp:30
  },

  montir:{
  name:'Montir',
  tasks:[
  '🔧 Memperbaiki motor',
  '🔧 Mengganti oli',
  '🔧 Mengganti ban'
  ],
  events:[
  '⭐ Pelanggan puas',
  '😂 Baut jatuh entah kemana',
  '💀 Tangan kena oli'
  ],
  exp:20
  },

  kuli:{
  name:'Kuli',
  tasks:[
  '🏋️ Mengangkat semen',
  '🏋️ Mengangkat batu bata',
  '🏋️ Membantu proyek'
  ],
  events:[
  '⭐ Mandor memberi bonus',
  '😂 Hampir ketimpa semen',
  '💀 Capek banget'
  ],
  exp:50
  }
  }


  let type = (args[0] || '').toLowerCase()

  if (!type) {
  let list = Object.keys(jobs).map(v=>'⌬ .kerja '+v).join('\n')

  return conn.reply(m.chat,`
${(global.namebot || 'BOT').toUpperCase()} WORK ❀

Pilih pekerjaan:

${list}

Contoh:
.kerja ojek
`,m)
  }

  let job = jobs[type]

  if (!job) return m.reply('Pekerjaan tidak ditemukan')


  let task = pickRandom(job.tasks)
  let event = pickRandom(job.events)

  let money = Math.floor(Math.random()*30000)+10000
  let exp = job.exp


  user.money += money
  user.exp += exp
  user.lastnguli = new Date * 1


  let text = `
${(global.namebot || 'BOT').toUpperCase()} WORK ❀

👷 Pekerjaan : ${job.name}

📋 Tugas :
${task}

🎲 Kejadian :
${event}

💹 Money : +${money}
Exp : +${exp}
`.trim()

  conn.sendMessage(m.chat,{
  text
  },{quoted:m})
  }

  handler.help = ['rpg-kerja']
  handler.tags = ['rpg']
  handler.command = ['rpg-kerja']
  handler.group = true



  function pickRandom(list){
  return list[Math.floor(Math.random()*list.length)]
  }

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-kerja", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-kerja", m, ctx)

handler.command = ['rpg-kerja']
handler.help = ['rpg-kerja']
handler.tags = ['rpg']
handler.group = true

export default handler
