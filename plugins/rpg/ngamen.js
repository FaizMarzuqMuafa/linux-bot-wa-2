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
    name: 'ngamen',
    alias: [],
    category: "rpg",
    description: "Ngamen di jalanan untuk mencari koin",
    usage: ".ngamen",
    example: ".ngamen",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 0,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};

    const staminaCost = 10;
    user.rpg.stamina = user.rpg.stamina ?? 100;

    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Suara serak, tenggorokan kering! 🥵\n\nNgamen butuh *${staminaCost} Stamina*, sisa stamina kamu *${user.rpg.stamina}*. Minum es teh dulu gih! ☕`);
    }

    user.rpg.stamina -= staminaCost;

    await m.react("🎸");

    const locations = [
      { name: "Perempatan Lampu Merah", min: 3000, max: 10000 },
      { name: "Warung Kopi", min: 5000, max: 15000 },
      { name: "Depan Minimarket", min: 4000, max: 12000 },
      { name: "Kafe Gaul", min: 8000, max: 25000 },
      { name: "Angkringan", min: 2000, max: 8000 }
    ];

    const loc = locations[Math.floor(Math.random() * locations.length)];
    const earning = Math.floor(Math.random() * (loc.max - loc.min + 1)) + loc.min;

    await m.reply(`Mulai jreng-jreng gitar di *${loc.name}*... 🎶\nSemoga hari ini banyak yang ngasih receh! 💸`);
    await new Promise((resolve) => setTimeout(resolve, 3000));

    user.koin = (user.koin || 0) + earning;

    const expGain = Math.floor(earning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);

    await m.react("✅");

    let txt = `ALHAMDULILLAH HASIL NGAMEN! 🎸\n\n`;
    txt += `Lokasi: *${loc.name}*\n`;
    txt += `💵 Pendapatan: *+Rp ${earning.toLocaleString("id-ID")}*\n`;
    txt += `📈 EXP: *+${expGain}*\n`;
    txt += `⚡ Stamina: *-${staminaCost}*\n\n`;
    txt += `Lumayan buat beli nasi bungkus hari ini! 🤤`;

    m.reply(txt);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/ngamen", feature)

let handler = (m, ctx) => rbRun("rpg/ngamen", m, ctx)

handler.command = ['ngamen']
handler.help = ['.ngamen']
handler.tags = ['rpg']
handler.description = 'Ngamen di jalanan untuk mencari koin'
handler.example = '.ngamen'

export default handler
