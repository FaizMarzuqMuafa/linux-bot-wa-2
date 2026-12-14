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
    name: 'leveluprpg',
    alias: [],
    category: "rpg",
    description: "Toggle notifikasi level up RPG",
    usage: ".leveluprpg <on/off>",
    example: ".leveluprpg on",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };

  function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();

    if (!user.settings) user.settings = {};

    if (sub === "on") {
      user.settings.rpgLevelupNotif = true;
      db.save();
      return m.reply(`✅ *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` + `> Status: *ON* ✅\n` + `> Kamu akan menerima notifikasi RPG saat naik level!`);
    }

    if (sub === "off") {
      user.settings.rpgLevelupNotif = false;
      db.save();
      return m.reply(`❌ *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` + `> Status: *OFF* ❌\n` + `> Notifikasi RPG level up dinonaktifkan.`);
    }

    const status = user.settings.rpgLevelupNotif !== false ? "ON ✅" : "OFF ❌";
    return m.reply(
      `🔔 *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` +
        `> Status saat ini: *${status}*\n\n` +
        `*📋 *ᴜsᴀɢᴇ:*
\n` +
        `> > \`.leveluprpg on\` - Aktifkan\n` +
        `> > \`.leveluprpg off\` - Nonaktifkan\n` +
        ``,
    );
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/leveluprpg", feature)

let handler = (m, ctx) => rbRun("rpg/leveluprpg", m, ctx)

handler.command = ['leveluprpg']
handler.help = ['.leveluprpg <on/off>']
handler.tags = ['rpg']
handler.description = 'Toggle notifikasi level up RPG'
handler.example = '.leveluprpg on'

export default handler
