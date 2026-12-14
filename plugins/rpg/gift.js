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
    name: "gift",
    alias: [],
    category: "rpg",
    description: "Beri hadiah ke pasangan untuk meningkatkan love",
    usage: ".gift <item> <jumlah>",
    example: ".gift diamond 1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};

    if (!user.rpg.spouse) {
      return m.reply(`❌ *ʙᴇʟᴜᴍ ᴍᴇɴɪᴋᴀʜ*\n\n` + `> Kamu belum menikah!\n` + `> Nikah dulu dengan \`.marry @user\``);
    }

    const args = m.args || [];
    const itemKey = args[0]?.toLowerCase();
    const amount = parseInt(args[1]) || 1;

    if (!itemKey) {
      return m.reply(
        `🎁 *ɢɪꜰᴛ*\n\n` +
          `*📋 *ᴜsᴀɢᴇ:*
\n` +
          `> > Pilih item untuk diberikan\n` +
          `> > \`.gift diamond 1\`\n` +
          ``,
      );
    }

    user.inventory = user.inventory || {};

    if ((user.inventory[itemKey] || 0) < amount) {
      return m.reply(`❌ *ɪᴛᴇᴍ ᴛɪᴅᴀᴋ ᴄᴜᴋᴜᴘ*\n\n` + `> Item *${itemKey}* kamu: ${user.inventory[itemKey] || 0}\n` + `> Butuh: ${amount}`);
    }

    const spouseJid = user.rpg.spouse;
    const partner = db.getUser(spouseJid);

    if (!partner) {
      return m.reply(`❌ *ᴘᴀsᴀɴɢᴀɴ ɴᴏᴛ ꜰᴏᴜɴᴅ*\n\n> Pasangan tidak ditemukan di database!`);
    }

    partner.inventory = partner.inventory || {};

    user.inventory[itemKey] -= amount;
    partner.inventory[itemKey] = (partner.inventory[itemKey] || 0) + amount;

    user.rpg.love = (user.rpg.love || 0) + amount * 10;
    if (partner.rpg) partner.rpg.love = (partner.rpg.love || 0) + amount * 10;

    db.save();

    let txt = `🎁 *ɢɪꜰᴛ sᴜᴋsᴇs*\n\n`;
    txt += `> 💝 Kamu memberikan ${amount}x ${itemKey}\n`;
    txt += `> 👤 Untuk: @${spouseJid.split("@")[0]}\n`;
    txt += `> Love: +${amount * 10}\n\n`;
    txt += `> _So sweet! _`;

    await m.reply(txt, { mentions: [spouseJid] });
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/gift", feature)

let handler = (m, ctx) => rbRun("rpg/gift", m, ctx)

handler.command = ['gift']
handler.help = ['.gift <item> <jumlah>']
handler.tags = ['rpg']
handler.description = 'Beri hadiah ke pasangan untuk meningkatkan love'
handler.example = '.gift diamond 1'

export default handler
