/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs'), path = require('path')
const RPG = require('../../lib/rpg'), LIM = require('../../lib/limitdb'), DV = require('../../lib/dev'), ST = require('../../lib/style')
const B = ST.B, fmt = RPG.fmt
const tag = (j) => '@' + String(j).split('@')[0]

const ACT = {
  dev: 'hub', devmenu: 'hub', devpanel: 'hub',
  adduang: 'gold+', addgold: 'gold+', addmoney: 'gold+', tambahuang: 'gold+',
  kurangiuang: 'gold-', delgold: 'gold-', delmoney: 'gold-',
  setuang: 'gold=', setgold: 'gold=',
  addexp: 'exp+', setlevel: 'lv=', setlv: 'lv=', addlevel: 'lv+', addlv: 'lv+', addpts: 'pts+',
  addenergi: 'en+', addenergy: 'en+', addlimit: 'en+', delenergi: 'en-', setenergi: 'en=', setlimit: 'en=', energiinf: 'eninf', infenergi: 'eninf',
  fullheal: 'heal', sembuhkan: 'heal', resetcd: 'cd', additem: 'item+', delitem: 'item-', listitem: 'items', cekuser: 'cek', infouser: 'cek',
  xpgrup: 'gxp', setlevelgrup: 'glv', premium: 'prem', addpremium: 'prem', delpremium: 'prem-', addprem: 'prem+', delprem: 'prem-', listprem: 'premlist',
  spawnboss: 'boss', devlog: 'log',
}
const OWNER_OK = new Set(['addprem', 'delprem', 'listprem', 'premium', 'addpremium', 'delpremium'])

const HUB = (p) => `${B('DEV PANEL')}  𓂀
━━━━━━━━━━━━━━━━━━━━
Target: @user • reply • nomor • *me* • *all* (semua pemain RPG)
Jumlah: 1000 • 25rb • 2jt • 1m • 1t

${B('Uang (gold)')}
${p}adduang <target> <jumlah>
${p}kurangiuang <target> <jumlah>
${p}setuang <target> <jumlah>

${B('Level & EXP')}
${p}addexp <target> <jumlah>
${p}setlevel <target> <level>
${p}addlevel <target> <jumlah>
${p}addpts <target> <jumlah>  (poin stat)

${B('Energi (limit harian)')}
${p}addenergi <target> <jumlah>
${p}delenergi <target> <jumlah>
${p}setenergi <target> <jumlah>
${p}energiinf <target>  (tak terbatas, ulangi = matikan)
_Energi dipakai setelah jatah harian habis (Free 7 / Premium 30)_

${B('Karakter RPG')}
${p}fullheal <target>  • ${p}resetcd <target>
${p}additem <target> <id_item> [jumlah]
${p}delitem <target> <id_item> [jumlah]
${p}listitem  • ${p}cekuser <target>

${B('Level grup')}
${p}xpgrup <target> <jumlah>  (di grup)
${p}setlevelgrup <target> <level>

${B('Premium')}
${p}premium add <target> [30d|12j|2w|1bln]
${p}premium del <target>  • ${p}premium list

${B('Lainnya')}
${p}spawnboss  • ${p}devlog  • ${p}backup (Vault)`

function giveExp(u, n) {
  if (n >= 0) {
    u.exp += n; let up = 0
    while (u.level < RPG.MAXLV && u.exp >= RPG.expNeed(u.level)) { u.exp -= RPG.expNeed(u.level); u.level++; u.pts += 3; up++ }
    if (u.level >= RPG.MAXLV) u.exp = 0
    if (up) DV.fullHeal(RPG, u)
    return up
  }
  u.exp = Math.max(0, u.exp + n); return 0
}

module.exports = {
  name: 'dev', alias: Object.keys(ACT).filter(k => k !== 'dev'), category: 'owner', noLimit: true, noReg: true,
  cmds: ['dev', 'adduang', 'kurangiuang', 'setuang', 'addexp', 'setlevel', 'addlevel', 'addpts', 'addenergi', 'delenergi', 'setenergi', 'energiinf', 'fullheal', 'resetcd', 'additem', 'delitem', 'listitem', 'cekuser', 'xpgrup', 'setlevelgrup', 'premium', 'listprem', 'spawnboss', 'devlog'],
  desc: 'DEV: kontrol penuh uang, level, exp, energi, item, premium',
  run: async ({ sock, m, reply, args, command, prefix, isDev, isCreator, isGroup }) => {
    if (!isDev && !(OWNER_OK.has(command) && isCreator)) return reply('*Khusus Dev.* Fitur ini hanya untuk pemilik utama bot.')
    const act = ACT[command]; if (!act) return
    const sendT = (text, mentions = []) => sock.sendMessage(m.chat, { text, mentions }, { quoted: m })
    const p = prefix
    try {
      if (act === 'hub') return reply(HUB(p))

      if (act === 'items') {
        const ids = Object.keys(RPG.D.ITEMS), rows = ids.map(id => `${id} — ${RPG.D.ITEMS[id].n || ''}`)
        return reply(`${B('ID ITEM')} (${ids.length})\n━━━━━━━━━━━━━━━━━━━━\n${rows.join('\n')}\n\nPakai: ${p}additem @user <id_item> [jumlah]`)
      }
      if (act === 'log') {
        const L = DV.lastLogs(15); if (!L.length) return reply('Belum ada catatan aksi Dev.')
        return reply(`${B('CATATAN DEV')} (15 terakhir)\n━━━━━━━━━━━━━━━━━━━━\n` + L.map(x => `${new Date(x.t).toLocaleString('id-ID', { timeZone: require('../../lib/settingsdb').get('timezone'), day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} • ${x.act} • ${x.detail}`).join('\n'))
      }
      if (act === 'boss') {
        const b = RPG.spawnBoss(); DV.log(m.sender, 'spawnboss', b.n)
        return reply(`${b.e} World Boss baru muncul!\n*${b.n}*\nHP ${fmt(b.maxhp)} • ATK ${b.atk} • DEF ${b.def}\nSerang: ${p}attackboss`)
      }
      if (['prem', 'prem+', 'prem-', 'premlist'].includes(act)) {
        let sub = act === 'prem+' ? 'add' : act === 'prem-' ? 'del' : act === 'premlist' ? 'list' : (args[0] || '').toLowerCase()
        const rest = ['prem'].includes(act) ? args.slice(1) : args
        if (act === 'prem' && command === 'addpremium') sub = 'add'
        if (['list', 'daftar'].includes(sub) || act === 'premlist') {
          const L = DV.premInfo(); if (!L.length) return reply('Belum ada user premium.')
          return sendT(`${B('USER PREMIUM')} (${L.length})\n━━━━━━━━━━━━━━━━━━━━\n` + L.map((x, i) => `${i + 1}. ${tag(x.jid)} — ${x.until ? 'sisa ' + DV.durLabel(x.until - Date.now()) : 'permanen'}`).join('\n'), L.map(x => x.jid))
        }
        if (!['add', 'tambah', 'del', 'hapus', 'cek'].includes(sub)) return reply(`Pakai:\n${p}premium add <target> [30d|12j|2w|1bln]\n${p}premium del <target>\n${p}premium list\n${p}premium cek <target>`)
        const R = DV.resolve(m, rest); if (!R.jids.length) return reply('Tandai orangnya, reply pesannya, atau tulis nomornya.')
        if (['cek'].includes(sub)) {
          const E = DV.premInfo().find(x => x.jid === R.jids[0]); return sendT(E ? `${tag(E.jid)} premium — ${E.until ? 'sisa ' + DV.durLabel(E.until - Date.now()) : 'permanen'}` : `${tag(R.jids[0])} bukan premium.`, [R.jids[0]])
        }
        if (['del', 'hapus'].includes(sub)) {
          const out = R.jids.map(j => DV.delPremium(j) ? `${tag(j)} dicabut` : `${tag(j)} bukan premium`)
          DV.log(m.sender, 'premium del', R.jids.map(tag).join(' ')); return sendT(out.join('\n'), R.jids)
        }
        const ms = DV.parseDuration(R.rest[0]); if (Number.isNaN(ms)) return reply('Durasi tidak dikenali. Contoh: 30d, 12j, 2w, 1bln, atau kosongkan untuk permanen.')
        const out = R.jids.map(j => { const until = DV.addPremium(j, ms); return `${tag(j)} premium ${until ? 'sampai ' + new Date(until).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'permanen'}` })
        DV.log(m.sender, 'premium add', `${R.jids.map(tag).join(' ')} ${ms ? DV.durLabel(ms) : 'perm'}`); return sendT(out.join('\n'), R.jids)
      }

      const R = DV.resolve(m, args), needTarget = !R.all
      let targets = R.jids
      if (!targets.length && !R.all) return reply(`Tandai orangnya, reply pesannya, tulis nomornya, atau pakai *me* / *all*.\nPanel lengkap: ${p}dev`)

      const rpgList = () => R.all ? RPG.allUsers() : targets.map(j => RPG.get(j)).filter(Boolean)
      const noRpg = () => reply('Target belum punya karakter RPG (suruh dia ketik ' + p + 'rpgstart).')
      const names = (L) => L.length === 1 ? tag(L[0].id) : `${L.length} pemain`
      const mentions = (L) => L.length === 1 ? [L[0].id] : []
      const amountArg = () => DV.parseAmount(R.rest[0])

      if (act === 'cek') {
        const j = R.all ? m.sender : targets[0], u = RPG.get(j)
        const prem = DV.premInfo().find(x => x.jid === j), REG = require('../../lib/regdb')
        const gl = isGroup ? DV.grpLevel(m.chat).u[j] || 0 : null
        let t = `${B('DATA USER')} ${tag(j)}\n━━━━━━━━━━━━━━━━━━━━\nTerdaftar : ${REG.isRegistered(j) ? 'ya' : 'belum'}\nPremium   : ${prem ? (prem.until ? 'sisa ' + DV.durLabel(prem.until - Date.now()) : 'permanen') : 'bukan'}\nEnergi    : ${(() => { const tr = prem ? 'premium' : 'free', i = LIM.info(j, tr); return i.unlimited ? '∞ (tanpa batas)' : `${i.daily}/${i.max} +${i.bonus} bonus [${i.name}]` })()}`
        if (gl !== null) t += `\nXP grup   : ${fmt(gl)} (Lv ${Math.floor(Math.sqrt(gl / 100))})`
        if (u) { const s = RPG.stats(u); t += `\n\n${B('RPG')} ${u.name} — ${u.cls}\nLevel ${u.level} • EXP ${fmt(u.exp)}/${fmt(RPG.expNeed(u.level))}\nGold ${fmt(u.gold)} • Poin stat ${u.pts}\nHP ${fmt(u.hp)}/${fmt(s.maxhp)} • MP ${fmt(u.mp)}/${fmt(s.maxmp)}\nPower ${fmt(s.power)} • Clan ${u.clan || '-'}\nMenang ${u.wins || 0} • Kalah ${u.losses || 0} • Lantai terbaik ${u.bestFloor || 0}\nItem: ${Object.entries(u.inv).map(([k, v]) => `${k}×${v}`).join(', ') || '-'}` } else t += '\n\nBelum punya karakter RPG.'
        return sendT(t, [j])
      }

      if (['en+', 'en-', 'en=', 'eninf'].includes(act)) {
        const pool = R.all ? [...new Set([...RPG.allUsers().map(u => u.id), ...Object.keys(require('../../lib/regdb').allUsers())])] : targets
        if (act === 'eninf') {
          const out = pool.map(j => `${tag(j)} ${LIM.setInfinite(j, !LIM.infinite(j)) ? 'energi ∞ AKTIF' : 'energi ∞ dimatikan'}`)
          DV.log(m.sender, 'energiinf', pool.map(tag).join(' ').slice(0, 100)); return sendT(out.slice(0, 30).join('\n') + (out.length > 30 ? `\n… ${out.length} user` : ''), pool.slice(0, 30))
        }
        const n = amountArg(); if (Number.isNaN(n) || n < 0) return reply(`Jumlah tidak valid.\nContoh: ${p}${command} ${R.all ? 'all' : '@user'} 50`)
        if (act === 'en+') { if (R.all) LIM.addBonusAll(pool, n); else pool.forEach(j => LIM.addBonus(j, n)) }
        else if (act === 'en-') pool.forEach(j => LIM.addBonus(j, -n))
        else pool.forEach(j => LIM.setBonus(j, n))
        DV.log(m.sender, command, `${act} ${n} → ${R.all ? 'semua (' + pool.length + ')' : pool.map(tag).join(' ')}`)
        const note = ''
        return sendT(`${B('ENERGI')} ${act === 'en+' ? '+' : act === 'en-' ? '−' : '='}${fmt(n)} → ${pool.length === 1 ? tag(pool[0]) + `\nBonus sekarang: ${fmt(LIM.bonus(pool[0]))}` : pool.length + ' user'}${note}`, pool.length === 1 ? pool : [])
      }

      if (act === 'item+' || act === 'item-') {
        const id = String(R.rest[0] || '').toLowerCase(); if (!id) return reply(`Contoh: ${p}${command} @user hp_potion 5\nDaftar id: ${p}listitem`)
        if (!RPG.D.ITEMS[id]) return reply(`Item *${id}* tidak ada. Lihat daftar: ${p}listitem`)
        const n = Math.max(1, Math.min(9999, Math.floor(DV.parseAmount(R.rest[1] || '1')) || 1)), L = rpgList(); if (!L.length) return noRpg()
        for (const u of L) { if (act === 'item+') RPG.give(u, id, n); else RPG.take(u, id, Math.min(n, u.inv[id] || 0)) }
        RPG.save(); DV.log(m.sender, command, `${id}×${n} → ${names(L)}`)
        return sendT(`${B('ITEM')} ${act === 'item+' ? '+' : '−'}${n} ${RPG.D.ITEMS[id].n || id} → ${names(L)}`, mentions(L))
      }

      if (act === 'heal' || act === 'cd') {
        const L = rpgList(); if (!L.length) return noRpg()
        for (const u of L) { if (act === 'heal') DV.fullHeal(RPG, u); else u.cd = {} }
        RPG.save(); DV.log(m.sender, command, names(L))
        return sendT(act === 'heal' ? `HP & MP ${names(L)} dipulihkan penuh.` : `Semua cooldown RPG ${names(L)} direset.`, mentions(L))
      }

      if (act === 'gxp' || act === 'glv') {
        if (!isGroup) return reply('Perintah ini dipakai di dalam grup.')
        const n = amountArg(); if (Number.isNaN(n)) return reply(`Contoh: ${p}${command} @user ${act === 'gxp' ? '500' : '10'}`)
        const G = DV.grpLevel(m.chat), pool = R.all ? Object.keys(G.u) : targets
        if (!pool.length) return reply('Belum ada anggota yang punya XP di grup ini.')
        for (const j of pool) G.u[j] = Math.max(0, act === 'gxp' ? (G.u[j] || 0) + n : DV.xpFor(Math.max(0, n)))
        require('../../lib/jsondb')('level').save(); DV.log(m.sender, command, `${n} → ${pool.length} orang di ${m.chat.split('@')[0]}`)
        const j0 = pool[0]; return sendT(`${B('LEVEL GRUP')} ${pool.length === 1 ? tag(j0) + ` → Lv ${Math.floor(Math.sqrt(G.u[j0] / 100))} (${fmt(G.u[j0])} XP)` : pool.length + ' anggota diubah'}`, pool.length === 1 ? [j0] : [])
      }

      const L = rpgList(); if (!L.length) return noRpg()
      const n = amountArg()
      if (Number.isNaN(n)) return reply(`Jumlah tidak valid.\nContoh: ${p}${command} ${R.all ? 'all' : '@user'} 5jt`)
      let line = ''
      if (act === 'gold+' || act === 'gold-' || act === 'gold=') {
        for (const u of L) u.gold = Math.max(0, act === 'gold=' ? n : u.gold + (act === 'gold-' ? -Math.abs(n) : n))
        line = `${B('UANG')} ${act === 'gold+' ? '+' : act === 'gold-' ? '−' : '='}${fmt(Math.abs(n))} gold → ${names(L)}${L.length === 1 ? `\nSaldo: ${fmt(L[0].gold)} gold` : ''}`
      } else if (act === 'exp+') {
        let ups = 0; for (const u of L) ups += giveExp(u, n)
        line = `${B('EXP')} ${n >= 0 ? '+' : '−'}${fmt(Math.abs(n))} → ${names(L)}${L.length === 1 ? `\nLevel ${L[0].level} • EXP ${fmt(L[0].exp)}/${fmt(RPG.expNeed(L[0].level))}` : ''}${ups ? `\nNaik level: ${ups}×` : ''}`
      } else if (act === 'lv=' || act === 'lv+') {
        if (act === 'lv=' && n < 1) return reply('Level minimal 1.')
        for (const u of L) DV.setLevel(RPG, u, act === 'lv=' ? n : u.level + n)
        line = `${B('LEVEL')} ${names(L)} → ${L.length === 1 ? 'Lv ' + L[0].level + ` (rank ${RPG.rankOf(L[0].level).name})` : act === 'lv=' ? 'Lv ' + Math.min(RPG.MAXLV, n) : (n >= 0 ? '+' : '') + n + ' level'}\n_Maks level ${RPG.MAXLV}. Poin stat ikut disesuaikan, HP/MP dipulihkan._`
      } else if (act === 'pts+') {
        for (const u of L) u.pts = Math.max(0, (u.pts || 0) + n)
        line = `${B('POIN STAT')} ${n >= 0 ? '+' : '−'}${fmt(Math.abs(n))} → ${names(L)}${L.length === 1 ? `\nTotal: ${L[0].pts}` : ''}`
      }
      RPG.save(); DV.log(m.sender, command, `${n} → ${R.all ? 'semua (' + L.length + ')' : names(L)}`)
      return sendT(line, mentions(L))
    } catch (e) { console.log('[dev]', e); return reply('Gagal: ' + e.message) }
  },
}
