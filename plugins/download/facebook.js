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
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _facebook = (() => {

  async function getToken() {
    const url = "https://fbdownloader.to/id";
    const { data: html } = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7"
      }
    });

    const regex = /k_exp="(.*?)".*?k_token="(.*?)"/s;
    const match = html.match(regex);
    if (!match) throw new Error("Token tidak ditemukan");

    return {
      k_exp: match[1],
      k_token: match[2]
    };
  }

  async function fbDownloader(fbUrl) {
    const { k_exp, k_token } = await getToken();

    const payload = new URLSearchParams({
      k_exp,
      k_token,
      p: "home",
      q: fbUrl,
      lang: "id",
      v: "v2",
      W: ""
    });

    const { data } = await axios.post("https://fbdownloader.to/api/ajaxSearch", payload, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": "Mozilla/5.0",
        "X-Requested-With": "XMLHttpRequest",
        "Origin": "https://fbdownloader.to",
        "Referer": "https://fbdownloader.to/id"
      }
    });

    if (!data || !data.data) throw new Error("Gagal mengambil data video");

    const html = data.data;
    const results = [];

    const rowRegex = /<td class="video-quality">(.*?)<\/td>[\s\S]*?(?:href="(.*?)"|data-videourl="(.*?)")/g;
    let match;
    while ((match = rowRegex.exec(html)) !== null) {
      const quality = match[1].trim();
      const url = match[2] || match[3];
      if (quality && url) results.push({ quality, url });
    }

    return results;
  }

  let handler = async (m, { conn, text }) => {
    if (!text) return m.reply(`🎬 *FACEBOOK*\n\nDownload video Facebook.\n\n*COMMAND:*\n- \`${m.prefix || '.'}facebook\` — Download video Facebook.\n- \`${m.prefix || '.'}fb\` — Alternatif facebook.\n\n*PENGGUNAAN:*\n\`${m.prefix || '.'}fb <link>\``);

    try {
      const results = await fbDownloader(text);
      if (!results.length) return m.reply("❌ Tidak ada video ditemukan.");

      const videoUrl = results[0].url;

      const { data: buffer } = await axios.get(videoUrl, { responseType: 'arraybuffer' });

      await conn.sendMessage(m.chat, { video: buffer, caption: `📥 Download dari Facebook\nKualitas: ${results[0].quality}` }, { quoted: m });
    } catch (e) {
      m.reply("❌ Gagal mengunduh video: " + e.message);
    }
  };

  handler.help = ['facebook <link>'];
  handler.tags = ['download']
  handler.command = ['facebook', 'fb']
  handler.limit = true;

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _facebook.tags = ['download']


  const rbPlugin = oneCommand(_facebook, 'facebook')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/facebook", feature)

let handler = (m, ctx) => rbRun("download/facebook", m, ctx)

handler.command = ['facebook', 'fb']
handler.help = ['facebook']
handler.tags = ['download']

export default handler
