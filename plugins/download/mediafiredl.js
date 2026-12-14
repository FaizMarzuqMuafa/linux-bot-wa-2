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
import { wrapPlugin, te, oneCommand } from '../../lib/core/plugin-engine.js'
import { mediafire } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _mediafiredl = (() => {
  const pluginConfig = {
    name: "mediafiredl",
    alias: [],
    category: "download",
    description: "Download file dari MediaFire",
    usage: ".mediafiredl <url>",
    example: ".mediafiredl https://www.mediafire.com/file/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };

  function getFileName(result) {
    const directName = result?.meta?.title?.trim();
    const urlName = decodeURIComponent(
      result?.download?.link_download?.split("/").pop()?.split("?")[0] || "",
    );
    const extension = urlName.includes(".") ? `.${urlName.split(".").pop()}` : "";
    if (directName && extension && !directName.includes("."))
      return `${directName}${extension}`;
    return directName || urlName || `mediafire_${Date.now()}${extension}`;
  }

  async function handler(m, { sock }) {
    const url = m.text?.trim();

    if (!url) {
      return m.reply(
        `📦 *MEDIAFIRE*\n\nDownload file dari MediaFire.\n\n*COMMAND:*\n- \`${m.prefix}mediafiredl\` — Download file MediaFire.\n\n*PENGGUNAAN:*\n\`${m.prefix}mediafiredl <url>\``,
      );
    }

    if (!url.match(/mediafire\.com/i)) {
      return m.reply(`❌ *URL tidak valid. Gunakan link MediaFire.*`);
    }
    await m.react("🕕");

    try {
      const result = await mediafire(url);
      await sock.sendMessage(
        m.chat,
        {
          document: { url: result.download.link_download },
          fileName: getFileName(result),
          mimetype: result.download.mimetype,
          contextInfo: {
            forwardingScore: 99,
            isForwarded: true,
          },
        },
        { quoted: m },
      );
    } catch (err) {
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _mediafiredl.tags = ['download']

  _mediafiredl.limit = true

  const rbPlugin = oneCommand(_mediafiredl, 'mediafiredl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/mediafiredl", feature)

let handler = (m, ctx) => rbRun("download/mediafiredl", m, ctx)

handler.command = ['mediafiredl']
handler.help = ['mediafiredl']
handler.tags = ['download']
handler.description = 'Download file dari MediaFire'
handler.example = '.mediafiredl https://www.mediafire.com/file/xxx'
handler.limit = true

export default handler
