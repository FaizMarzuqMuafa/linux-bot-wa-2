/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs'), path = require('path')
const GG = require('../../lib/grupdb'), RPG = require('../../lib/rpg'), REG = require('../../lib/regdb'), DV = require('../../lib/dev'), { B } = require('../../lib/style')
const { runtime } = require('../../lib/myfunc'), plugins = require('../../lib/pluginloader')
const jidOfNum = (n) => String(n).replace(/[^0-9]/g, '') + '@s.whatsapp.net'
const tag = (j) => '@' + String(j).split('@')[0]
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DV.DBDIR, f), 'utf8')) } catch { return [] } }

module.exports = {
  name: 'botstat', alias: ['statbot', 'statusbot', 'listowner', 'banchat', 'unbanchat', 'listbanchat', 'leavegc', 'keluargc', 'pesan', 'kirimpesan', 'resetgrupset'],
  category: 'owner', owner: true, noLimit: true, noReg: true,
  cmds: ['botstat', 'listowner', 'banchat', 'unbanchat', 'listbanchat', 'leavegc', 'pesan', 'resetgrupset'],
  desc: 'Status bot, daftar owner, blokir grup, keluar grup, kirim pesan, reset pengaturan grup',
  run: async ({ sock, m, reply, text, args, command, prefix, isGroup, isDev, S }) => {
    try {
      const idArg = () => { const a = args.find(x => /@g\.us$/.test(x)); return a || (isGroup ? m.chat : null) }
      if (['botstat', 'statbot', 'statusbot'].includes(command)) {
        const groups = Object.keys(await sock.groupFetchAllParticipating().catch(() => ({}))).length, mem = process.memoryUsage()
        const banChats = Object.values(GG.all()).filter(g => g.ban).length
        return reply(`${B('STATUS BOT')}\n━━━━━━━━━━━━━━━━━━━━\nAktif       : ${runtime(process.uptime())}\nRAM         : ${(mem.rss / 1048576).toFixed(0)} MB (heap ${(mem.heapUsed / 1048576).toFixed(0)} MB)\nNode        : ${process.version}\nMode        : ${S.get('mode')}${S.get('maintenance') ? ' • maintenance' : ''}\nPlugin      : ${plugins.list().length}\nGrup        : ${groups}${banChats ? ` (${banChats} diblokir)` : ''}\nTerdaftar   : ${Object.keys(REG.allUsers()).length} user\nPemain RPG  : ${RPG.allUsers().length}\nPremium     : ${DV.premInfo().length}\nDiban       : ${readJson('banned.json').length}\nOwner       : ${(global.owner || []).length + readJson('owner.json').length}\nLimit/hari  : Free ${S.get('limitfree') > 0 ? S.get('limitfree') : '∞'} • Premium ${S.get('limitprem') > 0 ? S.get('limitprem') : '∞'} • Owner ∞`)
      }
      if (command === 'listowner') {
        const devs = (global.dev || global.owner).map(jidOfNum), extra = readJson('owner.json'), main = (global.owner || []).map(jidOfNum).filter(j => !devs.includes(j))
        return sock.sendMessage(m.chat, { text: `${B('DAFTAR PEMILIK')}\n━━━━━━━━━━━━━━━━━━━━\n${B('Dev')} (kontrol penuh)\n${devs.map(tag).join('\n')}\n${main.length ? `\n${B('Owner utama')}\n${main.map(tag).join('\n')}\n` : ''}\n${B('Owner tambahan')} (.addowner)\n${extra.length ? extra.map(tag).join('\n') : '-'}`, mentions: [...devs, ...main, ...extra] }, { quoted: m })
      }
      if (command === 'listbanchat') {
        const l = Object.entries(GG.all()).filter(([, g]) => g.ban).map(([id]) => id)
        if (!l.length) return reply('Tidak ada grup yang diblokir.')
        const names = []; for (const id of l) { const md = await sock.groupMetadata(id).catch(() => null); names.push(`${md ? md.subject : 'grup tidak dikenal'}\n   ${id}`) }
        return reply(`${B('GRUP DIBLOKIR')} (${l.length})\n━━━━━━━━━━━━━━━━━━━━\n${names.map((n, i) => `${i + 1}. ${n}`).join('\n')}`)
      }
      if (['banchat', 'unbanchat', 'resetgrupset'].includes(command)) {
        const id = idArg(); if (!id) return reply(`Tulis ID grupnya (lihat ${prefix}listgc) atau pakai perintah ini langsung di dalam grup.\nContoh: ${prefix}${command} 1203630xxxxxxxx@g.us`)
        const md = await sock.groupMetadata(id).catch(() => null), nm = md ? md.subject : id
        if (command === 'resetgrupset') { delete GG.all()[id]; GG.save(); return reply(`Pengaturan grup *${nm}* dikosongkan.`) }
        GG.get(id).ban = command === 'banchat' ? true : undefined; if (command === 'unbanchat') delete GG.get(id).ban; GG.save()
        return reply(command === 'banchat' ? `Grup *${nm}* diblokir. Bot tidak lagi melayani siapa pun di sana (owner tetap bisa; buka: ${prefix}unbanchat).` : `Grup *${nm}* dibuka blokirnya.`)
      }
      if (['leavegc', 'keluargc'].includes(command)) {
        const id = args.find(x => /@g\.us$/.test(x)); if (!id) return reply(`Tulis ID grupnya (lihat ${prefix}listgc).\nContoh: ${prefix}leavegc 1203630xxxxxxxx@g.us`)
        const md = await sock.groupMetadata(id).catch(() => null); if (!md) return reply('Bot tidak berada di grup itu / ID salah.')
        if (require('../../lib/core/lock').isLockedGroup(id)) return reply('Grup resmi Xeryuu dikunci dan tidak bisa ditinggalkan.')
        await sock.groupLeave(id); return reply(`Bot keluar dari grup *${md.subject}*.`)
      }
      if (['pesan', 'kirimpesan'].includes(command)) {
        const num = String(args[0] || '').replace(/[^0-9]/g, ''), msg = args.slice(1).join(' ').trim()
        if (num.length < 8 || !msg) return reply(`Contoh: ${prefix}pesan 628123456789 Halo, ini pesan dari owner.`)
        const j = num + '@s.whatsapp.net', ok = await sock.onWhatsApp(j).catch(() => [])
        if (!ok || !ok.length) return reply('Nomor itu tidak terdaftar di WhatsApp.')
        await sock.sendMessage(j, { text: msg }); return reply(`Pesan terkirim ke ${tag(j)}.`)
      }
    } catch (e) { console.log('[ownerplus]', e.message); reply('Gagal: ' + e.message) }
  },
}
