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
import axios from 'axios';

const feature = async ({ rbG, rbLib }) => {
  const execPromise = promisify(exec);

  const pluginConfig = {
    name: "swhdv4",
    alias: ["swhd4"],
    category: "Premium",
    description: "Convert document/URL to image/video (HD, Heavy File Support, Ultra Fast & Zero Buffering)",
    usage: ".swhdv4 [caption] atau .swhdv4 <link_tourl>",
    example: "reply document atau masukkan link tourl dengan .swhdv4",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 10,
    isEnabled: true,
  };

  async function handler(m, { sock, text, command, prefix }) {
    const fullText = (text || m.text || '').trim();
    
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urlMatch = fullText.match(urlRegex);

    const hasMedia = m.isMedia || m.hasQuotedMedia || (m.quoted && m.quoted.mtype === 'documentMessage') || urlMatch;

    if (!hasMedia) {
      return await sock.sendMessage(
        m.chat,
        {
          text: `⚠️ *Format Salah*\n\n` +
                `Contoh 1 (Reply Document):\nReply document video/image dengan caption \`${prefix || '.'}${command} [caption]\`\n\n` +
                `Contoh 2 (Pakai Link Tourl untuk file >30MB):\n\`${prefix || '.'}${command} https://qu.ax/xxx.mp4 [caption]\``,
        },
        { quoted: m }
      );
    }

    await m.react('⏰');

    let inputPath = null;
    let outputPath = null;

    try {
      let buffer = null;
      let mimeType = '';
      let captionText = fullText;

      if (urlMatch) {
        const mediaUrl = urlMatch[0];
        captionText = fullText.replace(mediaUrl, '').trim();

        const time = Date.now();
        inputPath = path.join('.', `input_url_${time}`);

        const response = await axios({
          method: 'get',
          url: mediaUrl,
          responseType: 'stream',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
          },
          timeout: 120000
        });

        const writer = fs.createWriteStream(inputPath);
        response.data.pipe(writer);

        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });

        mimeType = response.headers['content-type'] || '';

        if (!mimeType || mimeType.includes('octet-stream')) {
          if (mediaUrl.match(/\.(mp4|mkv|mov|avi|webm)/i)) mimeType = 'video/mp4';
          else if (mediaUrl.match(/\.(jpg|jpeg|png|webp)/i)) mimeType = 'image/jpeg';
        }
      } 
      else {
        buffer = m.isQuoted ? await m.quoted.download() : await m.download();
        
        mimeType = m.isQuoted 
          ? (m.quoted.mimetype || m.quoted.message?.documentMessage?.mimetype) 
          : (m.mimetype || m.message?.documentMessage?.mimetype);

        if (!mimeType) {
          throw new Error('Mimetype tidak ditemukan dari document.');
        }
      }

      if (mimeType.startsWith('video/') || (inputPath && !mimeType.startsWith('image/'))) {
        const time = Date.now();
        if (!inputPath) {
          inputPath = path.join('.', `input_${time}.mp4`);
          fs.writeFileSync(inputPath, buffer);
        }
        
        outputPath = path.join('.', `output_${time}.mp4`);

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
      } 
      else if (mimeType.startsWith('image/')) {
        const imgBuffer = buffer || fs.readFileSync(inputPath);
        await sock.sendMessage(
          m.chat,
          {
            image: imgBuffer,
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
      console.error('[SWHDV4 ERROR]', err);
      await m.react('❌');
      await sock.sendMessage(
        m.chat,
        {
          text: `❌ *Gagal convert document (V4)*\n\n> ${err.message}`,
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

rbRegister("premium/swhdv4", feature)

let handler = (m, ctx) => rbRun("premium/swhdv4", m, ctx)

handler.command = ['swhdv4', 'swhd4']
handler.help = ['.swhdv4 [caption] atau .swhdv4 <link_tourl>']
handler.tags = ['premium']
handler.description = 'Convert document/URL to image/video (HD, Heavy File Support, Ultra Fast & Zero Buffering)'
handler.example = 'reply document atau masukkan link tourl dengan .swhdv4'
handler.premium = true
handler.limit = true

export default handler
