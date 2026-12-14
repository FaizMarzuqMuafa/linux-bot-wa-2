/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const REG = require('../../lib/regdb'), L = require('../../lib/limitdb'), DV = require('../../lib/dev'), RC = require('../../lib/rpgctx'), S = require('../../lib/settingsdb')
const { B } = require('../../lib/style')
const fmtDate = (ms) => new Date(ms).toLocaleDateString('id-ID', { timeZone: S.get('timezone'), day: 'numeric', month: 'long', year: 'numeric' })

module.exports = {
  name: 'profile', alias: ['akun', 'myprofile', 'akunku'], category: 'main', cmds: ['profile'],
  desc: 'Profil akun: data register, status, sisa limit, ringkasan RPG (tetap bisa dipakai saat limit habis)',
  noReg: true, noLimit: true, alwaysAllow: true,
  run: async ({ sock, m, reply, prefix, pushname, isCreator, isDev, isPremium }) => {
    const jid = m.sender, u = REG.getUser(jid), num = jid.split('@')[0]
    const tier = (isCreator || isDev) ? 'owner' : isPremium ? 'premium' : 'free'
    const i = L.info(jid, tier), prem = DV.premInfo().find(x => x.jid === jid)
    const status = isDev ? 'Dev' : isCreator ? 'Owner' : isPremium ? `Premium${prem && prem.until ? ` (sampai ${fmtDate(prem.until)})` : ' (permanen)'}` : 'Free'

    const UI = require('../../lib/rpgui'), { G } = UI
    const rows = []
    if (u) rows.push(['Nama', u.name], ['Umur', `${u.age} tahun`], ['Nomor', `+${num}`], ['No. Seri', u.serial], ['Daftar', fmtDate(u.at)])
    else rows.push(['Nama', pushname], ['Nomor', `+${num}`], ['Register', `belum (${prefix}daftar nama.umur, di grup)`])
    rows.push(['Status', status])
    let t = UI.compose({ glyph: G.eye, title: 'Profil Akun', rows })
    const lim = i.unlimited ? [['Sisa', '∞ (tanpa batas)']] : [['Terpakai', `${i.used}/${i.max}`], ['Sisa', `${i.daily}${i.bonus ? ` (+${i.bonus} energi bonus)` : ''}`], ['Reset', `${L.resetText()} lagi`]]
    t += '\n\n' + UI.compose({ glyph: G.sun, title: 'Limit Harian', rows: lim, tail: [!i.unlimited && i.left <= 0 && 'Limit habis — fitur lain terkunci sampai reset.', !i.unlimited && tier === 'free' && `Premium dapat ${L.max('premium') || '∞'}/hari → ${prefix}owner`] })

    const ru = require('../../lib/rpg').get(jid)
    if (ru) {
      const R = RC.R, s = R.stats(ru), c = R.D.CLASSES[ru.cls], r = R.rankOf(ru.level)
      t += '\n\n' + UI.compose({ glyph: G.lion, title: 'RPG', quote: [`${c.name}  •  Lv.${ru.level}  •  Rank ${r.tier} (${r.name})`, `${R.fmt(ru.gold)} gold  •  Power ${R.fmt(s.power)}${ru.clan ? `  •  Clan ${ru.clan}` : ''}`, `Menang ${ru.wins}  •  Kill ${R.fmt(ru.kills)}`] })
    } else t += '\n\n' + UI.compose({ glyph: G.lion, title: 'RPG', quote: ['Belum punya karakter'], hint: `${prefix}rpgstart` })

    try {
      let img = null
      if (ru) img = await RC.cardFor(sock, jid, ru, ru.name, 'PROFIL AKUN', new Date().toLocaleDateString('id-ID', { timeZone: S.get('timezone'), day: 'numeric', month: 'short', year: 'numeric' }))
      else img = await RC.avatar(sock, jid)
      if (img) return await sock.sendMessage(m.chat, { image: img, caption: t }, { quoted: m })
    } catch (e) { console.log('[profile img]', e.message) }
    return reply(t)
  },
}
