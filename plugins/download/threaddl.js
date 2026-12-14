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
import { wrapPlugin, oneCommand, sendAlbum } from '../../lib/core/plugin-engine.js'
import he from 'he'

const feature = async ({ rbG, rbLib }) => {
  const _threaddl = (() => {
  const BASE_URL = "https://workers-playground-cool-wood-c008.accoutydusra.workers.dev";

  function cleanText(text) {
    return he.decode(String(text || "")).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function uniqueByUrl(list = []) {
    const seen = new Set();
    const result = [];
    for (const item of list) {
      if (!item?.url || seen.has(item.url)) continue;
      seen.add(item.url);
      result.push(item);
    }
    return result;
  }

  function normalizeResult(data = {}) {
    const result = [];

    const videoQualities = uniqueByUrl(data.video?.qualities || []);
    for (const item of videoQualities) {
      result.push({
        Type: "video",
        Quality: item.quality || null,
        Result_url: item.url
      });
    }

    const images = uniqueByUrl(data.images?.urls || []);
    for (const item of images) {
      result.push({
        Type: "image",
        Result_url: item.url
      });
    }

    return result;
  }

  const pluginConfig = {
    name: "threaddl",
    alias: [],
    category: "download",
    description: "Download foto dan video dari postingan Threads tanpa repot!",
    usage: ".threaddl <url>",
    example: ".threaddl https://www.threads.net/@xxx/post/xxx",
    cooldown: 10,
    energi: 1,
    isEnabled: true
  };

  async function handler(m, { sock }) {
    const url = m.text?.trim();

    if (!url || !/threads/i.test(url)) {
      return m.reply(`🧵 *THREADS*\n\nDownload foto dan video dari postingan Threads.\n\n*COMMAND:*\n- \`.threaddl\` — Download foto dan video dari postingan Threads.\n\n*PENGGUNAAN:*\n\`.threaddl <link>\``);
    }

    await m.react("🕕");

    try {
      const res = await axios.get(BASE_URL, {
        timeout: 60000,
        validateStatus: () => true,
        params: { url: url, action: "info" },
        headers: {
          "sec-ch-ua-platform": `"Android"`,
          "user-agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36",
          "accept": "application/json",
          "sec-ch-ua": `"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"`,
          "content-type": "application/json",
          "sec-ch-ua-mobile": "?1",
          "origin": "https://threadsvid.com",
          "sec-fetch-site": "cross-site",
          "sec-fetch-mode": "cors",
          "sec-fetch-dest": "empty",
          "referer": "https://threadsvid.com/",
          "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
          "priority": "u=1, i"
        }
      });

      const data = res.data || {};
      const info = data.data || {};
      const result = normalizeResult(info);

      if (res.status >= 300 || data.success !== true || result.length === 0) {
        await m.react("❌");
        return m.reply(`⚠️ *Aduh, gagal mengambil data dari Threads!*\n\nMungkin postingan ini bersifat privat, sudah dihapus, atau link yang kamu berikan kurang tepat.\n\nAlasan sistem: ${data.message || data.error || "Tidak diketahui"}`);
      }

      const captionText = `*THREADS DOWNLOADER*

Halo! Ini hasil unduhan Threads yang kamu minta:

👤 *Pembuat*: ${info.author || "Unknown"}
📝 *Teks Postingan*: ${cleanText(info.title) || cleanText(info.description) || "Tidak ada deskripsi."}
📊 *Jumlah File Media*: ${result.length} file

*Semoga bermanfaat ya!* Jangan lupa mampir lagi kalau mau download yang lain. 🚀`;

      const mediaList = [];
      for (const item of result) {
        if (item.Type === "image") {
          mediaList.push({ image: { url: item.Result_url } });
        } else if (item.Type === "video") {
          mediaList.push({ video: { url: item.Result_url } });
        }
      }

      if (mediaList.length > 1) {
        await sendAlbum(sock, m.chat, mediaList.map((md, i) => ({
          type: md.video ? 'video' : 'image',
          url: (md.video || md.image).url,
          caption: i === 0 ? captionText : ''
        })), { quoted: m });
      } else if (mediaList.length === 1) {
        const media = mediaList[0];
        media.caption = captionText;
        await sock.sendMessage(m.chat, media, { quoted: m });
      }

      await m.react("✅");
    } catch (err) {
      console.error("[ThreadsDL]", err.message);
      await m.react("☢");
      m.reply("😔 *Sepertinya ada gangguan di sistemku.* \n\nTerjadi kesalahan fatal saat mencoba memproses link Threads tersebut. Silakan coba lagi nanti ya!");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _threaddl.tags = ['download']

  _threaddl.limit = true

  const rbPlugin = oneCommand(_threaddl, 'threaddl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/threaddl", feature)

let handler = (m, ctx) => rbRun("download/threaddl", m, ctx)

handler.command = ['threaddl']
handler.help = ['threaddl']
handler.tags = ['download']
handler.description = 'Download foto dan video dari postingan Threads tanpa repot!'
handler.example = '.threaddl https://www.threads.net/@xxx/post/xxx'
handler.limit = true

export default handler
