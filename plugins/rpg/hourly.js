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
import config from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'hourly',
    alias: [],
    category: "rpg",
    description: "Klaim hadiah per jam",
    usage: ".hourly",
    example: ".hourly",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };

  function msToTime(duration) {
    const minutes = Math.floor((duration / (1000 * 60)) % 60);
    const seconds = Math.floor((duration / 1000) % 60);
    return `${minutes} menit ${seconds} detik`;
  }

  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const isPremium = config.isPremium?.(m.sender) || false;

    if (!user.rpg) user.rpg = {};

    const COOLDOWN = 3600000;
    const lastClaim = user.rpg.lastHourly || 0;
    const now = Date.now();

    if (now - lastClaim < COOLDOWN) {
      const remaining = COOLDOWN - (now - lastClaim);
      return m.reply(`Eits, buru-buru amat kak! 😂\n\nJatah jam ini udah kamu ambil, tunggu *${msToTime(remaining)}* lagi ya baru balik ke sini! 🏃💨`);
    }

    const expReward = isPremium ? 1000 : 200;
    const moneyReward = isPremium ? 5000 : 1000;

    user.rpg.lastHourly = now;
    user.koin = (user.koin || 0) + moneyReward;

    const levelResult = await addExpWithLevelCheck(sock, m, db, user, expReward);
    db.save();

    await m.react("⏰");

    let txt = `WAKTUNYA GAJIAN JAM-JAMAN! ⏰\n\n`;
    txt += `Ini dia jatah kamu:\n`;
    txt += `💸 Koin: *+Rp ${moneyReward.toLocaleString("id-ID")}*\n`;
    txt += `📈 EXP: *+${expReward.toLocaleString("id-ID")}*\n\n`;
    txt += `Balik lagi 1 jam kemudian ya kak! 😘`;

    m.reply(txt);
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler)
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/hourly", feature)

let handler = (m, ctx) => rbRun("rpg/hourly", m, ctx)

handler.command = ['hourly']
handler.help = ['.hourly']
handler.tags = ['rpg']
handler.description = 'Klaim hadiah per jam'
handler.example = '.hourly'

export default handler
