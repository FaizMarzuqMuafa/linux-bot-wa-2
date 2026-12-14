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
import { addExpWithLevelCheck } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'woodcut',
    alias: [],
    category: "rpg",
    description: "Menebang pohon untuk mendapatkan kayu",
    usage: ".woodcut",
    example: ".woodcut",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 60,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};
    if (!user.inventory) user.inventory = {};

    const staminaCost = 15;
    user.rpg.stamina = user.rpg.stamina || 100;

    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Tangan kamu udah lecet kak megang kapak terus! 🥵🪓\n\nNebang butuh *${staminaCost} Stamina*, kamu cuma punya *${user.rpg.stamina}*. Istirahat kek! 🛌💤`);
    }

    user.rpg.stamina -= staminaCost;

    await m.react("🪓");
    await m.reply("Ctak! Ctak! Tumbangg! 🪓🌳\nMenebang pohon besar dengan sekuat tenaga...");
    await new Promise((r) => setTimeout(r, 3000));

    const drops = [
      { item: "wood", chance: 70, name: "🪵 Kayu", min: 2, max: 5 },
      { item: "stick", chance: 50, name: "🥢 Ranting", min: 1, max: 3 },
      { item: "apple", chance: 20, name: "Apel", min: 1, max: 2 },
      { item: "rubber", chance: 10, name: "⚫ Karet", min: 1, max: 1 },
    ];

    let results = [];
    for (const drop of drops) {
      if (Math.random() * 100 <= drop.chance) {
        const qty = Math.floor(Math.random() * (drop.max - drop.min + 1)) + drop.min;
        user.inventory[drop.item] = (user.inventory[drop.item] || 0) + qty;
        results.push({ name: drop.name, qty });
      }
    }

    if (results.length === 0) {
      user.inventory["wood"] = (user.inventory["wood"] || 0) + 1;
      results.push({ name: "🪵 Kayu", qty: 1 });
    }

    const expGain = Math.floor(Math.random() * 200) + 50;
    const levelResult = await addExpWithLevelCheck(sock, m, db, user, expGain);

    db.save();

    await m.react("✅");

    let txt = `POHONNYA TUMBANG! 🪓\n\n`;
    txt += `Kamu mungutin barang-barang ini:\n`;
    for (const r of results) {
      txt += `• ${r.name}: *+${r.qty}*\n`;
    }
    txt += `\n📈 EXP: *+${expGain}*\n`;
    txt += `⚡ Stamina: *-${staminaCost}*\n\n`;
    txt += `Awas encok kak, kalau capek istirahat (\`.heal\`) ya! 🥵🍃`;

    await m.reply(txt);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/woodcut", feature)

let handler = (m, ctx) => rbRun("rpg/woodcut", m, ctx)

handler.command = ['woodcut']
handler.help = ['.woodcut']
handler.tags = ['rpg']
handler.description = 'Menebang pohon untuk mendapatkan kayu'
handler.example = '.woodcut'

export default handler
