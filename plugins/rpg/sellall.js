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
    name: 'sellall',
    alias: [],
    category: "rpg",
    description: "Jual semua item yang bisa dijual sekaligus",
    usage: ".sellall",
    example: ".sellall",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true,
  };

  const SELL_PRICES = {
    rock: 20,
    coal: 50,
    iron: 200,
    gold: 1000,
    diamond: 5000,
    emerald: 10000,
    trash: 10,
    fish: 100,
    prawn: 200,
    octopus: 500,
    shark: 2000,
    whale: 10000,
    wood: 30,
    stick: 15,
    apple: 50,
    rubber: 100,
    rabbit: 150,
    deer: 300,
    boar: 500,
    bear: 1000,
    lion: 2000,
    dragon: 10000,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.inventory) user.inventory = {};

    let totalEarned = 0;
    let soldItems = [];

    for (const [item, price] of Object.entries(SELL_PRICES)) {
      const qty = user.inventory[item] || 0;
      if (qty > 0) {
        const earned = qty * price;
        totalEarned += earned;
        soldItems.push({ item, qty, earned });
        user.inventory[item] = 0;
      }
    }

    if (soldItems.length === 0) {
      return m.reply(`❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ɪᴛᴇᴍ*\n\n> Tidak ada item yang bisa dijual!`);
    }

    user.koin = (user.koin || 0) + totalEarned;

    db.save();

    let txt = `💰 *sᴇʟʟ ᴀʟʟ sᴜᴋsᴇs*\n\n`;
    txt += `*📦 *ɪᴛᴇᴍ ᴛᴇʀᴊᴜᴀʟ:*
\n`;
    for (const s of soldItems.slice(0, 10)) {
      txt += `> ${s.item}: ${s.qty}x = Rp ${s.earned.toLocaleString("id-ID")}\n`;
    }
    if (soldItems.length > 10) {
      txt += `> ... dan ${soldItems.length - 10} item lainnya\n`;
    }
    txt += `\n\n`;
    txt += `> 💵 Total: *Rp ${totalEarned.toLocaleString("id-ID")}*`;

    await m.reply(txt);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/sellall", feature)

let handler = (m, ctx) => rbRun("rpg/sellall", m, ctx)

handler.command = ['sellall']
handler.help = ['.sellall']
handler.tags = ['rpg']
handler.description = 'Jual semua item yang bisa dijual sekaligus'
handler.example = '.sellall'

export default handler
