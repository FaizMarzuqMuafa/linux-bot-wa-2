/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const L = require('../../lib/limitdb'), REG = require('../../lib/regdb'), { targets, tag } = require('../../lib/grouputil')
module.exports = {
  name: 'limit', alias: ['sisalimit', 'resetlimit', 'listlimit'], category: 'main', cmds: ['limit', 'resetlimit', 'listlimit'],
  desc: 'Cek sisa limit harian (owner: .resetlimit / .listlimit)', noLimit: true,
  run: async ({ sock, m, reply, text, command, prefix, isCreator, isDev, isPremium }) => {
    if (command === 'resetlimit') {
      if (!isCreator) return reply(global.mess.owner)
      if (/^all$/i.test(String(text).trim())) { L.reset(); return reply('Limit semua user dipulihkan.') }
      const t = targets(m, text)[0]; if (!t) return reply(`Tandai/reply user, atau pakai ${prefix}resetlimit all`)
      L.reset(t); return sock.sendMessage(m.chat, { text: `Limit ${tag(t)} dipulihkan.`, mentions: [t] }, { quoted: m })
    }
    if (command === 'listlimit') {
      if (!isCreator) return reply(global.mess.owner)
      const prem = new Set(require('../../lib/dev').premInfo().map(x => x.jid))
      const rows = Object.entries(REG.allUsers()).map(([jid, u]) => { const i = L.info(jid, prem.has(jid) ? 'premium' : 'free'); return { u, i } })
        .sort((a, b) => b.i.used - a.i.used).slice(0, 30)
      if (!rows.length) return reply('Belum ada user terdaftar.')
      return reply(`📊 *PEMAKAIAN LIMIT HARI INI*\nFree ${L.max('free') || '∞'} • Premium ${L.max('premium') || '∞'}\n\n` + rows.map(({ u, i }, n) => `${n + 1}. ${u.name} — ${i.unlimited ? '∞' : `${i.used}/${i.max}${i.bonus ? ` (+${i.bonus})` : ''}`} [${i.name}]`).join('\n'))
    }
    const tier = (isCreator || isDev) ? 'owner' : isPremium ? 'premium' : 'free', i = L.info(m.sender, tier)
    if (i.unlimited) return reply(`Limit kamu: ∞ (tanpa batas) — status ${i.name}`)
    reply(`📊 *LIMIT HARIAN*\nStatus   : ${i.name}\nSisa     : ${i.daily}/${i.max}${i.bonus ? `\nEnergi bonus: +${i.bonus} (tidak hangus saat ganti hari)` : ''}\nReset    : ${L.resetText()} lagi (tengah malam)\n\n${i.left <= 0 ? `Limit habis — hanya ${prefix}profile yang bisa dipakai.` : `Tiap perintah memotong 1 limit. Premium dapat ${L.max('premium') || '∞'}/hari.`}`)
  },
}
