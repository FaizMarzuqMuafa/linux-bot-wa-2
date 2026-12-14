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

import FormData from "form-data";
import fetch from "node-fetch";
import mime from "mime-types";
import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "gura",
    alias: ["guracanvas"],
    category: "canvas",
    description: "Bikin efek canvas gura dari fotomu",
    usage: ".gura (reply/kirim foto)",
    example: ".gura",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };

  async function uploadToCatbox(buffer, filename = "file.jpg") {
    const form = new FormData();
    form.append("reqtype", "fileupload");
    form.append("fileToUpload", buffer, {
      filename,
      contentType: mime.lookup(filename) || "image/jpeg",
    });

    const res = await fetch("https://catbox.moe/user/api.php", {
      method: "POST",
      body: form,
      headers: form.getHeaders(),
      timeout: 30000,
    });

    if (!res.ok) throw new Error("Catbox gagal");
    const url = await res.text();
    if (!url.startsWith("http")) throw new Error("Invalid response");
    return url;
  }

  async function handler(m, { sock }) {
    let media = null;

    if (m.quoted?.message) {
      const type = getContentType(m.quoted.message);
      if (!type || type !== "imageMessage") {
        return m.reply("⚠️ Kak, tolong reply ke pesan gambar ya!");
      }
      media = await downloadMediaMessage(m.quoted, "buffer", {});
    } else if (m.message) {
      const type = getContentType(m.message);
      if (!type || type !== "imageMessage") {
        return m.reply(`🦈 *GURA CANVAS*\n\nKirim atau reply foto dengan perintah \`${m.prefix}gura\` untuk memberikan efek Gura!`);
      }
      media = await downloadMediaMessage(m, "buffer", {});
    }

    if (!media) return m.reply("❌ Gagal membaca media, coba lagi!");

    await m.react("🕕");

    try {
      const imgUrl = await uploadToCatbox(media);

      const apiUrl = `https://api.nexray.eu.cc/canvas/gura?url=${encodeURIComponent(imgUrl)}`;
      const res = await fetch(apiUrl);
      
      if (!res.ok) throw new Error("API Nexray error");
      
      const buffer = Buffer.from(await res.arrayBuffer());

      await sock.sendMessage(m.chat, { image: buffer, caption: "🦈 *RAWWRR! Gura is here!*" }, { quoted: m });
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

rbRegister("maker/gura", feature)

let handler = (m, ctx) => rbRun("maker/gura", m, ctx)

handler.command = ['gura', 'guracanvas']
handler.help = ['.gura (reply/kirim foto)']
handler.tags = ['maker']
handler.description = 'Bikin efek canvas gura dari fotomu'
handler.example = '.gura'
handler.limit = true

export default handler
