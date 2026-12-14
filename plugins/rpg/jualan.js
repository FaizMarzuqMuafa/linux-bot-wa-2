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
    name: 'jualan',
    alias: [],
    category: "rpg",
    description: "Dagang asongan keliling",
    usage: ".jualan",
    example: ".jualan",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 180,
    energi: 0,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};

    const staminaCost = 18;
    user.rpg.stamina = user.rpg.stamina ?? 100;

    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Kaki lemes kebanyakan keliling! 🥵\n\nJualan butuh *${staminaCost} Stamina*, sisa stamina kamu *${user.rpg.stamina}*. Ngiyup bentar! 🏖️`);
    }

    user.rpg.stamina -= staminaCost;
    await m.react("🛒");
    await m.reply(`Cangcimen cangcimen! Kacang kuaci permen!\nNawarin dagangan ke orang lewat... 🗣️`);
    await new Promise(r => setTimeout(r, 3000));

    const gacha = Math.random();

    if (gacha < 0.2) {
      const rugi = Math.floor(Math.random() * 10000) + 5000;
      user.koin = Math.max(0, (user.koin || 0) - rugi);
      await m.react("🌧️");
      return m.reply(`HUJAN DERAS! DAGANGAN SEPI! 🌧️🥶\n\nNggak ada yang beli dan dagangan kerupukmu melempem semua.\nKerugian Modal: *Rp ${rugi.toLocaleString("id-ID")}*\n⚡ Stamina: -${staminaCost}\n\nBesok harus liat prakiraan cuaca nih! ☂️`);
    } else if (gacha > 0.85) {
      const lakuKeras = Math.floor(Math.random() * 80000) + 40000;
      user.koin = (user.koin || 0) + lakuKeras;
      const expGain = Math.floor(lakuKeras / 20);
      await addExpWithLevelCheck(sock, m, db, user, expGain);
      await m.react("🤑");
      return m.reply(`ADA BROMTON LEWAT DIBORONG SEMUA! 🚴‍♂️\n\nRombongan sepeda elit mampir dan ngeborong semua isotonik sama cangcimen!\n💵 Omzet Mendadak: *+Rp ${lakuKeras.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nBisa langsung pulang gasik ini mah! 🎉`);
    }

    const earning = Math.floor(Math.random() * 25000) + 10000;
    user.koin = (user.koin || 0) + earning;
    const expGain = Math.floor(earning / 20);
    await addExpWithLevelCheck(sock, m, db, user, expGain);

    await m.react("✅");
    m.reply(`DAGANGAN LAKU STANDAR! 🛒\n\n💵 Omzet: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nBesok kulakan lagi ah! 🛍️`);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/jualan", feature)

let handler = (m, ctx) => rbRun("rpg/jualan", m, ctx)

handler.command = ['jualan']
handler.help = ['.jualan']
handler.tags = ['rpg']
handler.description = 'Dagang asongan keliling'
handler.example = '.jualan'

export default handler
