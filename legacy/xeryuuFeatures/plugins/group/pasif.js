/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const P = require('../../lib/pasif'), { B } = require('../../lib/style')

const EXISTING = ['AFK otomatis', 'Anti Link (.antilink)', 'Anti Toxic', 'Anti Spam (.antispam)', 'Anti Delete & Anti View-Once', 'Welcome / Goodbye', 'Level & XP grup', 'Auto Responder (.addrespon)', 'Sapaan Dev/Owner', 'Jawaban game (tebak, kuis, dll)']

module.exports = {
  name: 'pasif', alias: ['otomatis', 'fiturpasif', 'autofitur'], category: 'group', noLimit: true, cmds: ['pasif'],
  desc: 'Pusat kontrol fitur pasif: fitur yang hidup tanpa command (salam, kalkulator otomatis, anti virtex, dll)',
  run: async ({ m, args, prefix, reply, isGroup, isAdmins, isCreator }) => {
    const chat = m.chat, a0 = String(args[0] || '').toLowerCase(), a1 = String(args[1] || '').toLowerCase()
    const onOff = (s) => (/^(on|aktif|nyala|hidup|1|ya)$/.test(s) ? true : /^(off|mati|nonaktif|0|tidak)$/.test(s) ? false : null)
    const canSet = isAdmins || isCreator
    if (!isGroup && a0 !== 'master') return reply('✕ Fitur pasif khusus grup — bot tidak membalas otomatis di chat pribadi. Pakai .pasif di dalam grup.')

    if (a0 === 'master') {
      if (!isCreator) return reply(global.mess.owner)
      const v = onOff(a1); if (v === null) return reply(`Saklar induk: *${P.master() ? 'ON' : 'OFF'}*\nPakai: ${prefix}pasif master on|off`)
      P.setMaster(v); return reply(`𓂀 Saklar induk fitur pasif: *${v ? 'ON' : 'OFF'}*${v ? '' : '\n_Semua fitur pasif berhenti di semua chat sampai dinyalakan lagi._'}`)
    }
    if (a0 === 'reset') { if (!canSet) return reply(global.mess.admin); P.reset(chat); return reply('𓂀 Pengaturan fitur pasif chat ini dikembalikan ke bawaan.') }
    if (a0 === 'semua' || a0 === 'all') {
      const v = onOff(a1); if (v === null) return reply(`Pakai: ${prefix}pasif semua on|off`)
      if (!canSet) return reply(global.mess.admin)
      let n = 0; for (const f of P.list(chat, isGroup)) { P.set(chat, f.key, v); n++ }
      return reply(`𓂀 ${n} fitur pasif ${v ? 'DINYALAKAN' : 'DIMATIKAN'} di chat ini.${v && isGroup ? '\n_Fitur keamanan hanya bisa menghapus pesan bila bot menjadi admin grup._' : ''}`)
    }
    if (a0) {
      const key = P.aliasOf(a0); if (!key) return reply(`✕ Fitur "${a0}" tidak dikenal. Ketik *${prefix}pasif* untuk daftar.`)
      const f = P.BY[key], v = onOff(a1)
      if (v === null) return reply(`𓂀 ${B(f.title.toUpperCase())}\n${P.isOn(chat, key, isGroup) ? '◆ AKTIF' : '◇ MATI'}${''} • bawaan: ${P.defOf(f, isGroup) ? 'aktif' : 'mati'}\n\n${f.desc}\n\n_${prefix}pasif ${key} on | off_`)
      if (!canSet) return reply(global.mess.admin)
      P.set(chat, key, v)
      return reply(`𓂀 *${f.title}* ${v ? 'dinyalakan' : 'dimatikan'} di grup ini.${v && f.mod && isGroup ? '\n_Menghapus pesan hanya bisa bila bot admin grup; admin & owner tidak pernah terkena._' : ''}`)
    }
    const rows = P.list(chat, isGroup), groups = [...new Set(rows.map(r => r.group))]
    let t = `𓂀 ${B('FITUR PASIF')} — hidup tanpa command\n${P.master() ? '' : '⚠️ _Saklar induk OFF: semua fitur pasif sedang berhenti._\n'}`
    for (const g of groups) { t += `\n❖ ${g.toUpperCase()}\n`; for (const r of rows.filter(x => x.group === g)) t += `${r.on ? '◆' : '◇'} *${r.key}* — ${r.title}\n` }
    t += `\n◆ aktif • ◇ mati\n${prefix}pasif <fitur> on|off (admin)\n${prefix}pasif <fitur> → detail • ${prefix}pasif semua on|off\n`
    t += `\n_Pasif lama yang tetap berjalan: ${EXISTING.join(', ')}._`
    return reply(t)
  },
  before: async (ctx) => P.handle(ctx),
}
