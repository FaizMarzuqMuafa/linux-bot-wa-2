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
import config from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: 'usercard',
    alias: [],
    category: "user",
    description: "Menampilkan kartu profil pengguna",
    usage: ".usercard [reply/tag]",
    example: ".usercard",
    isOwner: false, isPremium: false, isGroup: false, isPrivate: false,
    cooldown: 5, energi: 0, isEnabled: true,
  };

  function targetJid(m) {
    return m.mentionedJid?.[0] || m.quoted?.sender || m.sender;
  }

  async function handler(m, { sock, db }) {
    const jid = targetJid(m);
    const user = db.getUser?.(jid) || db.setUser?.(jid) || {};
    let name = m.pushName || jid.split("@")[0];

    if (m.isGroup) {
      try {
        const meta = await sock.groupMetadata(m.chat);
        const p = meta.participants?.find(x => (x.id || x.jid) === jid);
        if (p?.notify) name = p.notify;
      } catch {}
    }

    const premium = Boolean(user.isPremium || user.premium);
    const energi = user.energi ?? 0;
    const exp = user.exp ?? user.xp ?? 0;
    const level = user.level ?? Math.floor(Number(exp) / 100) + 1;

    return m.reply(
      `🪪 *USER CARD*\n\n` +
      `👤 Nama: *${name}*\n` +
      `📱 Nomor: @${jid.split("@")[0]}\n` +
      `⭐ Level: *${level}*\n` +
      `EXP: *${exp}*\n` +
      `⚡ Energi: *${energi === -1 ? "Unlimited" : energi}*\n` +
      `💎 Premium: *${premium ? "Ya" : "Tidak"}*`,
      { mentions: [jid] }
    );
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'main' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/usercard", feature)

let handler = (m, ctx) => rbRun("user/usercard", m, ctx)

handler.command = ['usercard']
handler.help = ['.usercard [reply/tag]']
handler.tags = ['main']
handler.description = 'Menampilkan kartu profil pengguna'
handler.example = '.usercard'

export default handler
