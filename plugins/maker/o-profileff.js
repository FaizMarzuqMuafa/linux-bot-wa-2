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
    name: "profileff",
    alias: ["profilff", "pff"],
    category: "canvas",
    description: "Buat gambar profil FF keren",
    usage: ".profileff <nama> | <guild> | <bg_index>",
    example: ".profileff Fauzan | Kaguya | 1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  const backgroundList = [
    "https://files.catbox.moe/6a4utu.jpg",
    "https://files.catbox.moe/bkc7z4.jpg",
    "https://files.catbox.moe/5f4r4j.jpg",
    "https://files.catbox.moe/wgvfbb.jpg",
    "https://files.catbox.moe/wo1fi3.jpg",
    "https://files.catbox.moe/11hbzc.jpg",
    "https://files.catbox.moe/8ahm3q.jpg",
    "https://files.catbox.moe/ohpm1n.jpg",
    "https://files.catbox.moe/nneipb.jpg",
    "https://files.catbox.moe/oge6p6.jpg",
    "https://files.catbox.moe/uoqhpg.jpg"
  ];

  let isFontLoaded = false;
  async function loadFont() {
      if (isFontLoaded) return;
      try {
          const fontBuffer = await axios.get("https://files.catbox.moe/knb2k0.otf", { responseType: "arraybuffer" }).then(r => r.data);
          GlobalFonts.register(Buffer.from(fontBuffer), "TeutonFF");
          isFontLoaded = true;
      } catch (e) { }
  }

  async function handler(m, { sock }) {
    await loadFont();
    const input = m.text?.trim();

    if (!input) {
      return m.reply(`⚠️ Harap masukkan nama!\nContoh: \`${m.prefix}${m.command} Fauzan | Guild | rand\``);
    }

    const parts = input.split("|").map(v => v.trim());
    const nickname = parts[0];
    const guild = parts[1] || "";
    let bgPick = parts[2] || "rand";

    if (bgPick.toLowerCase() === "rand" || bgPick.toLowerCase() === "random") {
      bgPick = String(Math.floor(Math.random() * backgroundList.length) + 1);
    }

    const index = parseInt(bgPick, 10) - 1;
    if (isNaN(index) || index < 0 || index >= backgroundList.length) {
      return m.reply(`⚠️ Background tidak valid! Pilih angka 1–${backgroundList.length} atau 'rand'.`);
    }

    await m.react("🕕");

    try {
      const bgBuffer = await axios.get(backgroundList[index], { responseType: 'arraybuffer' }).then(r => r.data);
      const bg = await loadImage(Buffer.from(bgBuffer));
      
      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

      const safeLeft = 300;
      const safeRight = canvas.width - 50;
      const maxWidth = safeRight - safeLeft;
      const x = safeLeft;
      const yName = canvas.height - 200;
      const yGuild = yName + 150;
      
      const fontFamily = isFontLoaded ? "TeutonFF" : "sans-serif";

      const fitText = (ctx, text, maxWidth, maxFont, minFont, fontFamily) => {
        let size = maxFont;
        while (size > minFont) {
          ctx.font = `bold ${size}px "${fontFamily}"`;
          if (ctx.measureText(text).width <= maxWidth) break;
          size -= 2;
        }
        return size;
      };

      const ellipsize = (ctx, text, maxWidth) => {
        if (ctx.measureText(text).width <= maxWidth) return text;
        let t = text;
        while (t.length > 1 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
        return t + "…";
      };

      let nameSize = fitText(ctx, nickname, maxWidth, 90, 26, fontFamily);
      ctx.font = `bold ${nameSize}px "${fontFamily}"`;
      ctx.textAlign = "left";

      const drawOutlined = (text, x, y) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(text, x, y);
        ctx.fillStyle = "#ffb300";
        ctx.fillText(text, x, y);
        ctx.strokeStyle = "rgba(0,0,0,0.8)";
        ctx.lineWidth = 1.8;
        ctx.strokeText(text, x, y);
      };

      drawOutlined(ellipsize(ctx, nickname, maxWidth), x, yName);

      if (guild.length > 0) {
        let guildSize = fitText(ctx, guild, maxWidth, 90, 26, fontFamily);
        ctx.font = `bold ${guildSize}px "${fontFamily}"`;
        drawOutlined(ellipsize(ctx, guild, maxWidth), x, yGuild);
      }

      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `🔥 Profil FF berhasil dibuat!\n👤 Nama: ${nickname}\n🛡️ Guild: ${guild || "-"}`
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

rbRegister("maker/o-profileff", feature)

let handler = (m, ctx) => rbRun("maker/o-profileff", m, ctx)

handler.command = ['profileff', 'profilff', 'pff']
handler.help = ['.profileff <nama> | <guild> | <bg_index>']
handler.tags = ['maker']
handler.description = 'Buat gambar profil FF keren'
handler.example = '.profileff Fauzan | Kaguya | 1'
handler.limit = true

export default handler
