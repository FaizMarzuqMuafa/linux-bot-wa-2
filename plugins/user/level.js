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
import { getDatabase, calculateLevel, expForLevel, getRole } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'level',
    alias: [],
    category: "user",
    description: "Cek level user",
    usage: ".level [@user]",
    example: ".level",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };

  function expToNextLevel(exp) {
    const currentLevel = calculateLevel(exp);
    const nextLevelExp = expForLevel(currentLevel + 1);
    return nextLevelExp - exp;
  }

  function getLevelBar(current, target) {
    const totalBars = 10;
    const filledBars = Math.min(
      Math.floor((current / target) * totalBars),
      totalBars,
    );
    const emptyBars = totalBars - filledBars;
    return "▰".repeat(filledBars) + "▱".repeat(emptyBars);
  }

  async function handler(m, { sock }) {
    const db = getDatabase();

    let targetJid = m.sender;
    let targetName = m.pushName || "Kamu";

    if (m.quoted) {
      targetJid = m.quoted.sender;
      targetName = m.quoted.pushName || targetJid.split("@")[0];
    } else if (m.mentionedJid?.length) {
      targetJid = m.mentionedJid[0];
      targetName = targetJid.split("@")[0];
    }

    const user = db.getUser(targetJid) || db.setUser(targetJid);
    if (!user.rpg) user.rpg = {};

    const exp = user.exp || 0;
    const level = calculateLevel(exp);
    const role = getRole(level);
    const currentLevelExp = expForLevel(level);
    const nextLevelExp = expForLevel(level + 1);
    const expInLevel = exp - currentLevelExp;
    const expNeeded = nextLevelExp - currentLevelExp;
    const progress = getLevelBar(expInLevel, expNeeded);

    let txt = `╭━━━━━━━━━━━━━━━━━╮\n`;
    txt += `┃ 📊 *ʟᴇᴠᴇʟ ɪɴꜰᴏ*\n`;
    txt += `╰━━━━━━━━━━━━━━━━━╯\n\n`;

    txt += `╭┈┈⬡「 👤 *ᴜsᴇʀ* 」\n`;
    txt += `┃ 🏷️ Name: *${targetName}*\n`;
    txt += `┃ 🆔 Tag: @${targetJid.split("@")[0]}\n`;
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    txt += `╭┈┈⬡「 📈 *sᴛᴀᴛs* 」\n`;
    txt += `┃ 📊 Level: *${level}*\n`;
    txt += `┃ ${role}\n`;
    txt += `┃ 🚄 Exp: *${exp.toLocaleString("id-ID")}*\n`;
    txt += `┃ 📊 Progress:\n`;
    txt += `┃ ${progress}\n`;
    txt += `┃ ${expInLevel.toLocaleString("id-ID")} / ${expNeeded.toLocaleString("id-ID")}\n`;
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    txt += `> Next level: *${expToNextLevel(exp).toLocaleString("id-ID")} exp* lagi!`;

    await m.reply(txt, { mentions: [targetJid] });
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/level", feature)

let handler = (m, ctx) => rbRun("user/level", m, ctx)

handler.command = ['level']
handler.help = ['.level [@user]']
handler.tags = ['user']
handler.description = 'Cek level user'
handler.example = '.level'

export default handler
