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

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const feature = async ({ rbG, rbLib }) => {
  const execPromise = promisify(exec);

  const pluginConfig = {
    name: "swhdv3",
    alias: ["swhd3"],
    category: "Premium",
    description: "Convert document to image/video (Ultra Fast & Zero Buffering)",
    usage: ".swhdv3 [caption]",
    example: "reply document dengan .swhdv3",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 10,
    isEnabled: true,
  };

  async function handler(m, { sock, text, command, prefix }) {
    if (!(m.isMedia || m.hasQuotedMedia)) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Salah*\n\nContoh:\nReply document video/image dengan caption ${prefix || '.'}${command} [caption]`,
        },
        { quoted: m }
      );
    }

    await m.react('⏰');

    let inputPath = null;
    let outputPath = null;

    try {
      const buffer = m.isQuoted ? await m.quoted.download() : await m.download();
      
      let mimeType = m.isQuoted 
        ? (m.quoted.mimetype || m.quoted.message?.documentMessage?.mimetype) 
        : (m.mimetype || m.message?.documentMessage?.mimetype);

      if (!mimeType) {
        throw new Error('Mimetype tidak ditemukan dari document.');
      }

      const captionText = text || m.text || '';

      if (mimeType.startsWith('video/')) {
        const time = Date.now();
        inputPath = path.join('.', `input_${time}.mp4`);
        outputPath = path.join('.', `output_${time}.mp4`);

        fs.writeFileSync(inputPath, buffer);

        try {
          await execPromise(
            `ffmpeg -i "${inputPath}" -c copy -movflags +faststart+frag_keyframe+empty_moov -map_metadata -1 "${outputPath}" -y`
          );
        } catch (ffmpegErr) {
          await execPromise(
            `ffmpeg -i "${inputPath}" -vcodec libx264 -pix_fmt yuv420p -acodec aac -movflags +faststart+frag_keyframe+empty_moov -map_metadata -1 "${outputPath}" -y`
          );
        }

        const videoBuffer = fs.readFileSync(outputPath);

        await sock.sendMessage(
          m.chat,
          {
            video: videoBuffer,
            mimetype: 'video/mp4',
            caption: captionText,
            ptv: false
          },
          { quoted: m }
        );
      } else if (mimeType.startsWith('image/')) {
        await sock.sendMessage(
          m.chat,
          {
            image: buffer,
            mimetype: mimeType,
            caption: captionText,
          },
          { quoted: m }
        );
      } else {
        throw new Error(`Tipe media tidak didukung: ${mimeType}`);
      }

      await m.react('✅');
    } catch (err) {
      console.error('[SWHDV3 ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Gagal convert document*\n\n> ${err.message}`,
        },
        { quoted: m }
      );
    } finally {
      if (inputPath && fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
      if (outputPath && fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }
  }

  pluginConfig.category = 'premium'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("premium/swhdv3", feature)

let handler = (m, ctx) => rbRun("premium/swhdv3", m, ctx)

handler.command = ['swhdv3', 'swhd3']
handler.help = ['.swhdv3 [caption]']
handler.tags = ['premium']
handler.description = 'Convert document to image/video (Ultra Fast & Zero Buffering)'
handler.example = 'reply document dengan .swhdv3'
handler.premium = true
handler.limit = true

export default handler
