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
import { wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'
import { exec, execFile } from 'child_process'
import { promisify } from 'util'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { DailymotionDL } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _dailymotiondl = (() => {
  const exec = promisify(execFile);

  const pluginConfig = {
    name: "dailymotiondl",
    alias: [],
    category: "download",
    description: "Download video dari Dailymotion",
    usage: ".dailymotiondl <url>",
    example: ".dailymotiondl https://www.dailymotion.com/video/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text) {
      m.react("❌");
      return m.reply(
        `🎬 *DAILYMOTION*\n\nDownload video Dailymotion (dikonversi ke MP4, proses bisa agak lama).\n\n*COMMAND:*\n- \`${m.prefix}dailymotiondl\` — Download video Dailymotion.\n\n*PENGGUNAAN:*\n\`${m.prefix}dailymotiondl <link>\``,
      );
    }

    m.react("🕕");

    try {
      const result = await DailymotionDL(text);

      if (!result.status) {
        m.react("☢");
        return m.reply(`❌ *Dailymotion Gagal*\n\n> ${result.error}`);
      }

      let caption =
        `🎬 *Dailymotion*\n\n` +
        `> 📌 ${result.title}\n` +
        `> ⏱️ Durasi: ${result.duration}\n` +
        `> 📺 Kualitas: ${result.quality}`;

      if (result.thumbnail) {
        await sock.sendMedia(m.chat, result.thumbnail, caption, m, {
          type: "image",
        });
      }

      if (result.video) {
        const tmpFile = path.join(os.tmpdir(), `dm_${Date.now()}.mp4`);

        await exec(
          "ffmpeg",
          [
            "-y",
            "-i",
            result.video,
            "-c",
            "copy",
            "-bsf:a",
            "aac_adtstoasc",
            tmpFile,
          ],
          { timeout: 120000 },
        );

        const buffer = fs.readFileSync(tmpFile);
        fs.unlinkSync(tmpFile);

        await sock.sendMessage(
          m.chat,
          {
            document: buffer,
            mimetype: "video/mp4",
            fileName:
              (result.title || "video").replace(/[<>:"/\\|?*]/g, "") + ".mp4",
            caption,
          },
          { quoted: m },
        );
      }

      m.react("✅");
    } catch (e) {
      console.error(e);
      m.react("☢");
      m.reply("❌ Gagal mengambil data Dailymotion, coba lagi nanti");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _dailymotiondl.tags = ['download']

  _dailymotiondl.limit = true

  const rbPlugin = oneCommand(_dailymotiondl, 'dailymotiondl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/dailymotiondl", feature)

let handler = (m, ctx) => rbRun("download/dailymotiondl", m, ctx)

handler.command = ['dailymotiondl']
handler.help = ['dailymotiondl']
handler.tags = ['download']
handler.description = 'Download video dari Dailymotion'
handler.example = '.dailymotiondl https://www.dailymotion.com/video/xxx'
handler.limit = true

export default handler
