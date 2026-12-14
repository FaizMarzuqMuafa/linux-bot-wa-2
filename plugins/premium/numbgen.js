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
import { wrapPlugin } from '../../lib/core/plugin-engine.js'


import axios from 'axios'

const feature = async ({ rbG, rbLib }) => {
  const FEATURE_CREDIT = "Fitur By: Kaguya MD";

  const pluginConfig = {
    name: "numbgen",
    alias: [],
    category: "Premium",
    description: "Imported plugin",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };

  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    let [negara, nomor] = text.split('|').map(v => v?.trim())

    if (!text) {
      return m.reply(`Contoh:\n${usedPrefix + command} russia\n${usedPrefix + command} russia|79654138229`)
    }

    const headers = {
      'user-agent': 'NB Android/1.0.0',
      'accept-encoding': 'gzip',
      system: 'Android',
      time: `${Date.now()}`,
      type: '2'
    }

    const atom = (text) => {
      const map = {
        minute: 1, minutes: 1,
        hour: 60, hours: 60,
        day: 1440, days: 1440,
        week: 10080, weeks: 10080
      }
      const [val, unit] = text.split(' ')
      return parseInt(val) * (map[unit] || 999999)
    }

    if (negara && !nomor) {
      try {
        const res = await axios.get(`https://lubansms.com/v2/api/freeCountries?language=en`, { headers })
        const country = res.data?.msg?.find(c => c.name.toLowerCase() === negara.toLowerCase())

        if (!country) throw `Negara ${negara} tidak ditemukan`
        if (!country.online) throw `Negara ${negara} sedang offline`

        const result = await axios.get(`https://lubansms.com/v2/api/freeNumbers?countries=${negara}`, { headers })
        const list = result.data?.msg?.filter(n => !n.is_archive) || []

        if (!list.length) throw `Gagal ambil nomor`

        const sorted = list.sort((a, b) => atom(a.data_humans) - atom(b.data_humans))
        const top = sorted.slice(0, 5)

        const pilih = top.map(n => `▢ ${usedPrefix + command} ${negara}|${n.full_number} — ${n.full_number} (${n.data_humans})`).join('\n')

        await conn.sendMessage(m.chat, {
          text: `LUBAN NUMBERS\nNegara: ${negara.toUpperCase()}\nTotal: ${list.length}\n\nKetik perintah di bawah untuk memilih nomor:\n${pilih}\n\n_Ryo Yamada MD_`
        }, { quoted: m })

      } catch (e) {
        m.reply(typeof e === 'string' ? e : 'Gagal ambil nomor')
      }
    }

    if (negara && nomor) {
      try {
        nomor = nomor.replace(/\D/g, '')
        const url = `https://lubansms.com/v2/api/freeMessage?countries=${negara}&number=${nomor}`
        const { data } = await axios.get(url, { headers })

        if (data.code !== 0 || !Array.isArray(data.msg)) throw 'Belum ada pesan'

        const pesan = data.msg
          .map(m => `Dari: ${m.in_number || '-'}\nTeks: ${m.text}\n${m.data_humans}`)
          .join('\n\n')

        m.reply(`Pesan untuk ${nomor} (${negara.toUpperCase()})\n\n${pesan}`)
      } catch (e) {
        m.reply(typeof e === 'string' ? e : 'Gagal cek pesan')
      }
    }
  }

  pluginConfig.category = 'premium'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("premium/numbgen", feature)

let handler = (m, ctx) => rbRun("premium/numbgen", m, ctx)

handler.command = ['numbgen']
handler.help = ['numbgen']
handler.tags = ['premium']
handler.description = 'Imported plugin'
handler.example = ''
handler.premium = true
handler.limit = true

export default handler
