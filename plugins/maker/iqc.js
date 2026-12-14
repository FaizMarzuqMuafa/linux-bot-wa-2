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
import axios from 'axios'
import fs from 'fs'
import https from 'https'
import http from 'http'
import FormData from 'form-data'
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { te, wrapPlugin, mergePlugins } from '../../lib/core/plugin-engine.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _iqc = (() => {
  const pluginConfig = {
      name: "iqc",
      alias: [],
      category: "canvas",
      description: "Membuat Fake Quote iOS style secara instan.",
      usage: ".iqc [text/reply]",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };

  async function handler(m, { sock, text }) {
      try {
          const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");

          if (!targetText) {
              let help = `💬 *FITUR FAKE QUOTE iOS*\n\n`
              help += `Fitur ini digunakan untuk membuat gambar quote elegan bergaya iOS dengan sangat cepat.\n\n`
              help += `*Cara Penggunaan:*\n`
              help += `- Ketik *${m.prefix}iqc <teks kamu>*\n`
              help += `- Atau kamu bisa membalas (reply) pesan teks orang lain dengan perintah *${m.prefix}iqc*\n\n`
              help += `_Pesan tersebut akan secara otomatis diubah menjadi quote keren!_`
              return m.reply(help)
          }

          await m.react('🕕');

          const apiUrl = `https://my.izuka-api.xyz/api/canvas/iqc?text=${encodeURIComponent(targetText)}`

          await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });

          await m.react('✅');
      } catch (error) {
          console.error("[IQC Plugin Error]", error)
          await m.react('❌')
          m.reply(`Maaf, terjadi kesalahan saat mencoba membuat gambar quote. Silakan coba lagi beberapa saat.`)
      }
  }

    return wrapPlugin(pluginConfig, handler)
  })()

  const __plugin = mergePlugins(
      'maker',
      _iqc
  )

  __plugin.limit = true

  const rbPlugin = oneCommand(__plugin, 'iqc')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("maker/iqc", feature)

let handler = (m, ctx) => rbRun("maker/iqc", m, ctx)

handler.command = ['iqc']
handler.help = ['iqc']
handler.tags = ['maker']
handler.limit = true

export default handler
