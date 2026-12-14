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

import { getAssetBuffer, defaultAvatar } from '../../lib/core/plugin-engine.js';
import * as _canvas from '@napi-rs/canvas'
import axios from "axios";
import path from "path";
import fs from "fs";


import { uploadTo0x0 } from '../../lib/core/plugin-engine.js';
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "fakeml",
    alias: ["mlbbfake", "mlcard", "mlfake"],
    category: "canvas",
    description: "Membuat fake ML profile card",
    usage: ".fakeml <nama> (reply/kirim foto)",
    example: ".fakeml Misaki",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  let fontRegistered = false;
  async function handler(m, { sock }) {
    const name = m.text?.trim();
    if (!name) {
      return m.reply(
        `🎮 *ꜰᴀᴋᴇ ᴍʟ ᴘʀᴏꜰɪʟᴇ*\n\n` +
          `> Masukkan nama untuk profile\n\n` +
          `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
          `> 1. Kirim foto + caption \`${m.prefix}fakeml <nama>\`\n` +
          `> 2. Reply foto dengan \`${m.prefix}fakeml <nama>\``,
      );
    }
    let buffer = null;
    if (
      m.quoted &&
      (m.quoted.type === "imageMessage" || m.quoted.mtype === "imageMessage")
    ) {
      try {
        buffer = await m.quoted.download();
      } catch (e) { m.reply(te(m.prefix, m.command, m.pushName));
      }
    } else if (m.isMedia && m.type === "imageMessage") {
      try {
        buffer = await m.download();
      } catch (e) { m.reply(te(m.prefix, m.command, m.pushName));
      }
    } else {
      try {
        let te = await sock.profilePictureUrl(m.sender, "image");
        buffer = Buffer.from(
          (await axios.get(te, { responseType: "arraybuffer" })).data,
        );
      } catch (error) { buffer = (getAssetBuffer("pp-kosong") || defaultAvatar());
      }
    }
    if (!buffer) {
      return m.reply(`❌ Kirim/reply gambar untuk dijadikan avatar!`);
    }
    m.react("🕕");
    try {
      const gmbr = await uploadTo0x0(buffer, {
        filename: "image.jpg",
        contentType: "image/jpeg",
      });
      await sock.sendMedia(
        m.chat,
        `https://api.nexray.web.id/maker/fakelobyml?avatar=${encodeURIComponent(gmbr.directUrl)}&nickname=${encodeURIComponent(name)}`,
        null,
        m,
        {
          type: "image",
        },
      );
      m.react("✅");
    } catch (error) { m.react("❌");
      m.reply(`Coba lagi`);
    }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/fakeml", feature)

let handler = (m, ctx) => rbRun("maker/fakeml", m, ctx)

handler.command = ['fakeml', 'mlbbfake', 'mlcard', 'mlfake']
handler.help = ['.fakeml <nama> (reply/kirim foto)']
handler.tags = ['maker']
handler.description = 'Membuat fake ML profile card'
handler.example = '.fakeml Misaki'
handler.limit = true

export default handler
