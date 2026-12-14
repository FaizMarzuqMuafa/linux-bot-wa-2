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

import { createCanvas, loadImage } from "@napi-rs/canvas";
import { te } from '../../lib/core/plugin-engine.js'
import axios from "axios";

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "mvp",
    alias: ["sertifikatmvp", "mvp"],
    category: "canvas",
    description: "Buat sertifikat MVP",
    usage: ".mvp <nama>",
    example: ".mvp Fauzan",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const text = m.text?.trim();

    if (!text) {
      return m.reply(`⚠️ Harap masukkan nama!\nContoh: \`${m.prefix}${m.command} Fauzan\``);
    }

    if (text.length > 20) {
      return m.reply("⚠️ Nama terlalu panjang! Maksimal 20 karakter.");
    }

    await m.react("🕕");

    try {
      const backgroundUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772230577235.jpeg";
      
      const response = await axios.get(backgroundUrl, { responseType: 'arraybuffer' });
      const bg = await loadImage(Buffer.from(response.data));

      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");

      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

      ctx.font = "bold 32px sans-serif";
      ctx.fillStyle = "#918A81";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(text, 640, 530);

      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: "🎉 Ini dia sertifikat MVP kamu!"
      }, { quoted: m });

      await m.react("✅");
    } catch (error) { await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/mvp", feature)

let handler = (m, ctx) => rbRun("maker/mvp", m, ctx)

handler.command = ['mvp', 'sertifikatmvp', 'mvp']
handler.help = ['.mvp <nama>']
handler.tags = ['maker']
handler.description = 'Buat sertifikat MVP'
handler.example = '.mvp Fauzan'
handler.limit = true

export default handler
