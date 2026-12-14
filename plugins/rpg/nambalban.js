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
    name: 'nambalban',
    alias: [],
    category: "rpg",
    description: "Buka jasa tambal ban, awas ban meledak!",
    usage: ".nambalban",
    example: ".nambalban",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 150,
    energi: 0,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};

    const staminaCost = 14;
    user.rpg.stamina = user.rpg.stamina ?? 100;

    if (user.rpg.stamina < staminaCost) {
      return m.reply(`Pompa angin macet, tangan kapalan! 🤕\n\nNambal butuh *${staminaCost} Stamina*, sisa stamina kamu *${user.rpg.stamina}*. Minum es teh dulu! 🧊`);
    }

    user.rpg.stamina -= staminaCost;
    await m.react("🛠️");
    await m.reply(`Sssshh... ngecek ban bocor pakai air sabun...\nKetemu paku nancep! 📍`);
    await new Promise(r => setTimeout(r, 3000));

    const gacha = Math.random();

    if (gacha < 0.15) {
      const healthLoss = 15;
      user.rpg.health = Math.max(0, (user.rpg.health ?? 100) - healthLoss);
      await m.react("💥");
      return m.reply(`DUAAAAR! BANNYA MELEDAK! 💥😭\n\nKamu mompa kerasa kenceng dan ban truk itu meledak di depan muka!\n💔 HP berkurang: -${healthLoss}\n⚡ Stamina: -${staminaCost}\n💵 Pendapatan: 0\n\nMuka item kena asep ban, apes bener! 💀`);
    }

    const earning = Math.floor(Math.random() * 20000) + 10000;
    user.koin = (user.koin || 0) + earning;
    const expGain = Math.floor(earning / 25);
    await addExpWithLevelCheck(sock, m, db, user, expGain);

    await m.react("✅");
    m.reply(`HASIL NAMBAL BAN! 🛠️\n\n💵 Pendapatan: *+Rp ${earning.toLocaleString("id-ID")}*\n📈 EXP: *+${expGain}*\n⚡ Stamina: -${staminaCost}\n\nSemoga di jalan nggak bocor lagi tuh orang! 💨`);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/nambalban", feature)

let handler = (m, ctx) => rbRun("rpg/nambalban", m, ctx)

handler.command = ['nambalban']
handler.help = ['.nambalban']
handler.tags = ['rpg']
handler.description = 'Buka jasa tambal ban, awas ban meledak!'
handler.example = '.nambalban'

export default handler
