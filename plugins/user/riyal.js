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
import { rpgPlugin } from '../../lib/features/games/rpg/rpg-system.js'
import config from '../../lib/features/games/rpg/rpg-system.js';
import { createRequire } from "node:module";

const feature = async ({ rbG, rbLib }) => {
  const require = createRequire(import.meta.url);
  const axios = require('axios')
  const pluginConfig = {
      name: 'riyal',
      alias: [],
      category: 'economy',
      description: 'Konversi mata uang Rupiah ke Riyal Arab Saudi / sebaliknya',
      usage: '.riyal <nominal> <idr/sar>',
      example: '.riyal 100000 idr\n.riyal 500 sar',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }

  const API_URL = 'https://api.exchangerate-api.com/v4/latest/IDR'

  async function getExchangeRate() {
      try {
          const response = await axios.get(API_URL, { timeout: 10000 })
          return response.data.rates.SAR
      } catch (err) {
          console.error('[Riyal] Error get rate:', err.message)
          return null
      }
  }

  function formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
      }).format(angka)
  }

  function formatRiyal(angka) {
      return new Intl.NumberFormat('ar-SA', {
          style: 'currency',
          currency: 'SAR',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
      }).format(angka)
  }

  async function handler(m, { sock }) {
      const args = m.args || []
      let nominal = parseFloat(args[0])
      const jenis = args[1]?.toLowerCase()

      if (!nominal || isNaN(nominal) || nominal <= 0) {
          return m.reply(
              `﷼ *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴀʀᴀʙ* ﷼\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Cara Pakai*\n` +
              `┃\n` +
              `┃   ${m.prefix}riyal <nominal> <idr/sar>\n` +
              `┃\n` +
              `┃ ✦ *Contoh*\n` +
              `┃\n` +
              `┃   ${m.prefix}riyal 100000 idr\n` +
              `┃   ${m.prefix}riyal 500 sar\n` +
              `┃\n` +
              `┃ ✦ *Keterangan*\n` +
              `┃   idr / rp → Rupiah ke Riyal\n` +
              `┃   sar / riyal → Riyal ke Rupiah\n` +
              `┃\n` +
              `┃ *YannRzy AI:* Mau konversi uang Arab banh~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }

      const isRupiah = jenis === 'rp' || jenis === 'idr'
      const isRiyal = jenis === 'sar' || jenis === 'riyal'

      if (!isRupiah && !isRiyal) {
          return m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> Jenis mata uang tidak valid darling~\n` +
              `> Gunakan *idr* atau *sar*\n\n` +
              `> Contoh: ${m.prefix}riyal 100000 idr`
          )
      }

      m.react('﷼')
      await m.reply(`⏳ *ᴍᴇɴɢʜɪᴛᴜɴɢ ᴋᴜʀꜱ...*\n\n *YannRzy AI:* Tunggu sebentar banh~ 🧮`)

      try {
          const kurs = await getExchangeRate()

          if (!kurs) {
              m.react('💔')
              return m.reply(
                  `💔 *ᴇʀʀᴏʀ*\n\n` +
                  `> Gagal mengambil kurs Riyal saat ini.\n` +
                  `> Coba lagi nanti darling~ 🥺`
              )
          }

          let hasil
          let hasilFormatted
          let asal
          let tujuan

          if (isRupiah) {
              hasil = nominal / kurs
              hasilFormatted = formatRiyal(hasil)
              asal = formatRupiah(nominal)
              tujuan = hasilFormatted
          } else {
              hasil = nominal * kurs
              hasilFormatted = formatRupiah(hasil)
              asal = formatRiyal(nominal)
              tujuan = hasilFormatted
          }

          const tanggal = new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
          })

          await m.reply(
              `﷼ *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴀʀᴀʙ* ﷼\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ 💰 *ɴᴏᴍɪɴᴀʟ*:\n` +
              `┃    ${asal}\n` +
              `┃\n` +
              `┃ 💱 *ʜᴀꜱɪʟ ᴋᴏɴᴠᴇʀꜱɪ*:\n` +
              `┃    ${tujuan}\n` +
              `┃\n` +
              `┃ 📊 *ᴋᴜʀꜱ ꜱᴀᴀᴛ ɪɴɪ*:\n` +
              `┃    1 SAR = Rp ${kurs.toLocaleString('id-ID')}\n` +
              `┃\n` +
              `┃ 📅 *ᴛᴀɴɢɢᴀʟ*: ${tanggal}\n` +
              `┃\n` +
              `┃ 🕋 *Fakta Arab Saudi:*\n` +
              `┃    Riyal adalah mata uang resmi Arab Saudi\n` +
              `┃    Uang kertas Riyal bergambar Masjid Nabawi\n` +
              `┃\n` +
              `┃ *YannRzy AI:* Ini hasilnya banh~ 🕌\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )

          m.react('✅')
      } catch (err) {
          console.error('[Riyal] Error:', err)
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Coba lagi ya darling~ 🥺`
          )
      }
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'economy' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/riyal", feature)

let handler = (m, ctx) => rbRun("user/riyal", m, ctx)

handler.command = ['riyal']
handler.help = ['.riyal <nominal> <idr/sar>']
handler.tags = ['economy']
handler.description = 'Konversi mata uang Rupiah ke Riyal Arab Saudi / sebaliknya'
handler.example = '.riyal 100000 idr\n.riyal 500 sar'

export default handler
