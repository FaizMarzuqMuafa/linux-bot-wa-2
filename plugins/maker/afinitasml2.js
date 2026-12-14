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
import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { te } from '../../lib/core/plugin-engine.js'
import axios from "axios";

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "afinitasml2",
    alias: [],
    category: "canvas",
    description: "Bikin card afinitas ML (versi 2) dari fotomu",
    usage: ".afinitasml2 (reply/kirim foto)",
    example: ".afinitasml2",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    let media = null;
    const msgObj = m.quoted?.message ? m.quoted : m;
    const type = getContentType(msgObj.message);

    if (!type || type !== "imageMessage") {
      return m.reply(`⚠️ Harap kirim atau reply foto dengan perintah \`${m.prefix}${m.command}\``);
    }
    
    await m.react("🕕");
    
    try {
      media = await downloadMediaMessage(msgObj, "buffer", {});
      if (!media) throw new Error("Gagal membaca media");

      const bgURL = "https://raw.githubusercontent.com/kayzzaoshi-code/Uploader/main/file_1772821724016.png";

      const bgBuffer = await axios.get(bgURL, { responseType: "arraybuffer" }).then(r => r.data);

      const userImage = await loadImage(media);
      const bg = await loadImage(Buffer.from(bgBuffer));

      const canvas = createCanvas(bg.width, bg.height);
      const ctx = canvas.getContext("2d");

      const frame = { x: 450, y: 847, width: 205, height: 205 };
      const avatarSize = 300;
      const avatarX = frame.x + (frame.width - avatarSize) / 2;
      const avatarY = frame.y + (frame.height - avatarSize) / 2;

      const minSide = Math.min(userImage.width, userImage.height);
      const cropX = (userImage.width - minSide) / 2;
      const cropY = (userImage.height - minSide) / 2;

      ctx.drawImage(
        userImage,
        cropX,
        cropY,
        minSide,
        minSide,
        avatarX,
        avatarY,
        avatarSize,
        avatarSize
      );

      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);

      const buffer = await canvas.encode("png");
      await sock.sendMessage(m.chat, { image: buffer, caption: "📱 *Afinitas ML v2*" }, { quoted: m });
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

rbRegister("maker/afinitasml2", feature)

let handler = (m, ctx) => rbRun("maker/afinitasml2", m, ctx)

handler.command = ['afinitasml2']
handler.help = ['.afinitasml2 (reply/kirim foto)']
handler.tags = ['maker']
handler.description = 'Bikin card afinitas ML (versi 2) dari fotomu'
handler.example = '.afinitasml2'
handler.limit = true

export default handler
