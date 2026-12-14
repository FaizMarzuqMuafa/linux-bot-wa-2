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

import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { te } from '../../lib/core/plugin-engine.js'
import axios from "axios";

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "fakeffduo",
    alias: [],
    category: "canvas",
    description: "Bikin gambar banner Fake FF (Duo)",
    usage: ".fakeffduo <nama1>|<nama2>|[bgNum]",
    example: ".fakeffduo Fauzan|Bot|1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  let isFontLoaded = false;
  async function loadFont() {
      if (isFontLoaded) return;
      const fontBuffer = await axios.get("https://files.catbox.moe/knb2k0.otf", { responseType: "arraybuffer" }).then(r => r.data);
      GlobalFonts.register(Buffer.from(fontBuffer), "TeutonNormal");
      isFontLoaded = true;
  }

  async function handler(m, { sock }) {
    await loadFont();
    const input = m.text?.trim();
    if (!input || !input.includes("|")) {
      return m.reply(`⚠️ Harap masukkan 2 nama dipisah dengan tanda |\nContoh: \`${m.prefix}${m.command} Fauzan|Bot|1\``);
    }

    const parts = input.split("|");
    const name1 = parts[0]?.trim();
    const name2 = parts[1]?.trim();
    const bg = parseInt(parts[2]?.trim() || "1");

    if (!name1 || !name2) {
      return m.reply(`⚠️ Parameter name1 dan name2 diperlukan!`);
    }

    const githubBaseUrl = "https://raw.githubusercontent.com/Raavfy-24/Maker/refs/heads/main";
    const max = 50;

    if (bg < 1 || bg > max) {
      return m.reply(`⚠️ Background harus 1-${max}`);
    }

    await m.react("🕕");
    
    try {
      const bgUrl = `${githubBaseUrl}/FAKE%20FF%20DUO/${bg}.png`;
      const bgBuffer = await axios.get(bgUrl, { responseType: "arraybuffer" }).then(r => r.data);

      const background = await loadImage(Buffer.from(bgBuffer));
      const canvas = createCanvas(background.width, background.height);
      const ctx = canvas.getContext("2d");

      ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

      ctx.font = `bold 38px "TeutonNormal"`;
      ctx.textAlign = "center";

      ctx.fillStyle = "#ffffff";
      ctx.fillText(name1, 212, canvas.height - 314);

      ctx.fillStyle = "#ffb300";
      ctx.fillText(name1, 212, canvas.height - 314);

      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 1.6;
      ctx.strokeText(name1, 212, canvas.height - 314);


      ctx.fillStyle = "#ffffff";
      ctx.fillText(name2, 740, canvas.height - 434);

      ctx.fillStyle = "#ffb300";
      ctx.fillText(name2, 740, canvas.height - 434);

      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 1.6;
      ctx.strokeText(name2, 740, canvas.height - 434);

      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "🎮 *Fake FF Duo*" }, { quoted: m });
      await m.react("✅");

    } catch (err) { await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/fakeffduo", feature)

let handler = (m, ctx) => rbRun("maker/fakeffduo", m, ctx)

handler.command = ['fakeffduo']
handler.help = ['.fakeffduo <nama1>|<nama2>|[bgNum]']
handler.tags = ['maker']
handler.description = 'Bikin gambar banner Fake FF (Duo)'
handler.example = '.fakeffduo Fauzan|Bot|1'
handler.limit = true

export default handler
