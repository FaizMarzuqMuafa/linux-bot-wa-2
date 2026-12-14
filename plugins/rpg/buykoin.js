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
    name: 'buykoin',
    alias: [],
    category: "rpg",
    description: "Tukar EXP menjadi Koin",
    usage: ".buykoin <jumlah>",
    example: ".buykoin 10000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };

  const EXP_PER_KOIN = 2;

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    if (!user.rpg) user.rpg = {};

    const args = m.args || [];
    const amountStr = args[0];

    if (!amountStr) {
      let txt = `💱 *Buy Koin*\n\n`;
      txt += `> Tukar EXP menjadi Koin!\n\n`;
      txt += `*📊 Kurs:*\n`;
      txt += `> 💎 ${EXP_PER_KOIN} EXP = 1 Koin\n\n`;
      txt += `*📋 Saldo:*\n`;
      txt += `> 🚄 EXP: *${(user.exp || 0).toLocaleString("id-ID")}*\n`;
      txt += `> 💰 Koin: *${(user.koin || 0).toLocaleString("id-ID")}*\n\n`;
      txt += `> Contoh: \`.buykoin 10000\`\n`;
      txt += `> Akan menggunakan ${10000 * EXP_PER_KOIN} EXP untuk 10.000 Koin`;

      return m.reply(txt);
    }

    let koinAmount = 0;
    if (amountStr === "all" || amountStr === "max") {
      koinAmount = Math.floor((user.exp || 0) / EXP_PER_KOIN);
    } else {
      koinAmount = parseInt(amountStr);
    }

    if (!koinAmount || koinAmount <= 0) {
      return m.reply(`❌ Masukkan jumlah koin yang valid!`);
    }

    const expNeeded = koinAmount * EXP_PER_KOIN;

    if ((user.exp || 0) < expNeeded) {
      const maxPossible = Math.floor((user.exp || 0) / EXP_PER_KOIN);
      return m.reply(
        `❌ *EXP tidak cukup!*\n\n` +
          `> Dibutuhkan: *${expNeeded.toLocaleString("id-ID")} EXP*\n` +
          `> EXP kamu: *${(user.exp || 0).toLocaleString("id-ID")} EXP*\n\n` +
          `> Maksimal: *${maxPossible.toLocaleString("id-ID")} Koin*`,
      );
    }

    const newExp = (user.exp || 0) - expNeeded;
    const newKoin = (user.koin || 0) + koinAmount;

    db.setUser(m.sender, {
      exp: newExp,
      koin: newKoin,
    });

    await m.react("💱");

    let txt = `💱 *Tukar Berhasil!*\n\n`;
    txt += `*📋 Detail:*\n`;
    txt += `> 🚄 EXP: *-${expNeeded.toLocaleString("id-ID")}*\n`;
    txt += `> 💰 Koin: *+${koinAmount.toLocaleString("id-ID")}*\n\n`;
    txt += `*📊 Saldo Sekarang:*\n`;
    txt += `> 🚄 EXP: *${newExp.toLocaleString("id-ID")}*\n`;
    txt += `> 💰 Koin: *${newKoin.toLocaleString("id-ID")}*`;

    m.reply(txt);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/buykoin", feature)

let handler = (m, ctx) => rbRun("rpg/buykoin", m, ctx)

handler.command = ['buykoin']
handler.help = ['.buykoin <jumlah>']
handler.tags = ['rpg']
handler.description = 'Tukar EXP menjadi Koin'
handler.example = '.buykoin 10000'

export default handler
