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
import { sendRpgPreview } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'coinflip',
    alias: [],
    category: "rpg",
    description: "Gambling coin flip",
    usage: ".coinflip <heads/tails> <bet>",
    example: ".coinflip heads 5000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);

    const args = m.args || [];
    const choice = args[0]?.toLowerCase();
    const bet = parseInt(args[1]);

    if (!choice || (choice !== "heads" && choice !== "tails" && choice !== "h" && choice !== "t")) {
      return m.reply(
        `🪙 *Tebak Koin Bandar* 🪙\n\n` +
          `Pilih gambar Garuda (Heads) atau Angka (Tails)!\n\n` +
          `*Cara Main:*\n` +
          `👉 \`.coinflip heads <taruhan>\`\n` +
          `👉 \`.coinflip tails <taruhan>\``
      );
    }

    if (!bet || bet < 1000) {
      return m.reply(`Taruhan receh ditolak! Minimal *Rp 1.000* ya bos! 🪙`);
    }

    if ((user.koin || 0) < bet) {
      return m.reply(`Mana koin lu? Di kantong sisa *Rp ${(user.koin || 0).toLocaleString("id-ID")}* doang, sok mau taruhan *Rp ${bet.toLocaleString("id-ID")}*! 😜`);
    }

    user.koin -= bet;

    const userChoice = choice === "heads" || choice === "h" ? "heads" : "tails";
    const result = Math.random() < 0.5 ? "heads" : "tails";
    const emoji = result === "heads" ? "🦅" : "🪙";

    await sendRpgPreview(sock, m.chat, `*CLING!* Koin emas dilempar tinggi ke udara... berputar-putar... 🪙`, "🪙 COINFLIP", "Flipping!", { quoted: m });
    await new Promise((r) => setTimeout(r, 2500));

    const isWin = userChoice === result;

    let txt = `*PLAK!* Bandar menutup koin di tangannya! 👋\n\n`;
    txt += `Tebakan Lu: *${userChoice.toUpperCase()}*\n`;
    txt += `Koin Menunjukkan: *${result.toUpperCase()}* ${emoji}\n\n`;

    if (isWin) {
      const winnings = bet * 2;
      user.koin = (user.koin || 0) + winnings;
      txt += `🎉 *MANTAP! TEBAKAN LU BENER!*\n`;
      txt += `💰 Cuan: *+Rp ${winnings.toLocaleString("id-ID")}*`;
    } else {
      txt += `🤣 *HAHAHA! LU SALAH TEBAK!*\n`;
      txt += `💸 Koin ditarik bandar: *-Rp ${bet.toLocaleString("id-ID")}*`;
    }

    db.save();
    await sendRpgPreview(sock, m.chat, txt, "🪙 COINFLIP", "Result!", {
      quoted: m,
    });
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/coinflip", feature)

let handler = (m, ctx) => rbRun("rpg/coinflip", m, ctx)

handler.command = ['coinflip']
handler.help = ['.coinflip <heads/tails> <bet>']
handler.tags = ['rpg']
handler.description = 'Gambling coin flip'
handler.example = '.coinflip heads 5000'

export default handler
