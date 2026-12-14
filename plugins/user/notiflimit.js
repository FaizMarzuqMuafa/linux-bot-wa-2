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
import { rpgPlugin } from '../../lib/features/games/rpg/rpg-system.js'
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'notiflimit',
      alias: [],
      category: "owner",
      description: "Mengaktifkan atau mematikan notifikasi potong limit secara global.",
      usage: ".notiflimit",
      example: ".notiflimit",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true,
  };

  async function handler(m, { sock }) {
      const db = getDatabase();

      const currentStatus = db.setting("notiflimit") ?? false;
      db.setting("notiflimit", !currentStatus);

      const newStatus = db.setting("notiflimit") ? "AKTIF ✅" : "MATI ❌";

      await m.reply(`*NOTIFIKASI LIMIT (GLOBAL)*\n\nStatus saat ini: *${newStatus}*\n\n> Ketika aktif, bot akan selalu memberitahu sisa limit SEMUA PENGGUNA setiap kali ada pemotongan saat menggunakan fitur bot.`);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/notiflimit", feature)

let handler = (m, ctx) => rbRun("user/notiflimit", m, ctx)

handler.command = ['notiflimit']
handler.help = ['.notiflimit']
handler.tags = ['user']
handler.description = 'Mengaktifkan atau mematikan notifikasi potong limit secara global.'
handler.example = '.notiflimit'
handler.owner = true

export default handler
