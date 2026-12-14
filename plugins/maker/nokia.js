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
    name: "nokia",
    alias: ["nokia"],
    category: "canvas",
    description: "Buat meme nokia",
    usage: ".nokia <nama> | <pesan>",
    example: ".nokia Bot | Halo dunia",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const input = m.text?.trim();

    if (!input || !input.includes("|")) {
      return m.reply(`⚠️ Harap masukkan nama dan pesan dipisah dengan tanda |\nContoh: \`${m.prefix}${m.command} Bot|Halo semuanya\``);
    }

    const [nama, text] = input.split("|").map((v) => v.trim());

    if (!nama || !text) {
      return m.reply(`⚠️ Harap lengkapi nama dan pesan!\nContoh: \`${m.prefix}${m.command} Bot|Halo\``);
    }

    await m.react("🕕");

    try {
      const bgUrl = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1771087955018.jpeg";
      const response = await axios.get(bgUrl, { responseType: 'arraybuffer' });
      const bg = await loadImage(Buffer.from(response.data));

      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

      ctx.font = 'bold 52px "Arial Black", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.fillText(nama, 342, 222);
      ctx.fillStyle = "#e1e5eb";
      ctx.shadowBlur = 3;
      ctx.shadowColor = "rgba(255, 255, 255, 0.5)";
      ctx.fillText(nama, 340, 220);
      ctx.shadowBlur = 0;

      ctx.font = '32px "Arial Black", sans-serif';
      ctx.fillStyle = "rgba(20, 20, 20, 0.8)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.shadowBlur = 1;
      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";

      const maxWidth = 580;
      const x = 90;
      let y = 300;
      const lineHeight = 38;

      const words = text.split(" ");
      let line = "";

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
          ctx.fillText(line, x, y);
          line = words[n] + " ";
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, y);

      const buffer = await canvas.encode("jpeg");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `📱 Pesan nokia dari ${nama}`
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

rbRegister("maker/nokia", feature)

let handler = (m, ctx) => rbRun("maker/nokia", m, ctx)

handler.command = ['nokia', 'nokia']
handler.help = ['.nokia <nama> | <pesan>']
handler.tags = ['maker']
handler.description = 'Buat meme nokia'
handler.example = '.nokia Bot | Halo dunia'
handler.limit = true

export default handler
