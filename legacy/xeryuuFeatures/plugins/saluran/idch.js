/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const CHI = require('../../lib/chinfo'), ui = require('../../lib/menuui'), ST = require('../../lib/style'), S = require('../../lib/settingsdb')
const LINE = '━━━━━━━━━━━━━━━━━━━━'
const copyBtn = (label, id, value) => ({ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: ST.cut(label, 30), id, copy_code: value }) })

function fmtDate(sec) {
  if (!sec) return '-'
  try { return new Date(sec * 1000).toLocaleDateString('id-ID', { timeZone: S.get('timezone'), day: 'numeric', month: 'long', year: 'numeric' }) } catch { return new Date(sec * 1000).toISOString().slice(0, 10) }
}
const STATE = { active: 'Aktif', suspended: 'Ditangguhkan', geosuspended: 'Dibatasi wilayah', terminated: 'Dihapus' }
const ROLE = { owner: 'Pemilik', admin: 'Admin', subscriber: 'Pengikut', guest: 'Belum mengikuti' }

function body(c, detail) {
  const link = c.code ? `https://whatsapp.com/channel/${c.code}` : '-'
  const rows = [
    `${ST.B('Nama')}      : ${c.name}${c.verified ? ' (terverifikasi)' : ''}`,
    `${ST.B('ID')}        : \`\`\`${c.id}\`\`\``,
    `${ST.B('Pengikut')}  : ${CHI.num(c.subs)}`,
  ]
  if (detail) {
    rows.push(`${ST.B('Status')}    : ${STATE[c.state] || c.state || '-'}`)
    rows.push(`${ST.B('Dibuat')}    : ${fmtDate(c.created)}`)
    if (c.role) rows.push(`${ST.B('Peran bot')} : ${ROLE[c.role] || c.role}`)
    if (c.reactions) rows.push(`${ST.B('Reaksi')}    : ${c.reactions === 'all' ? 'semua emoji' : c.reactions === 'basic' ? 'emoji dasar' : c.reactions === 'none' ? 'dimatikan' : c.reactions}`)
  }
  rows.push(`${ST.B('Tautan')}    : ${link}`)
  if (detail && c.desc) rows.push('', `${ST.B('Deskripsi')}`, ST.cut(c.desc, 600))
  return `${ST.B(detail ? 'INFO SALURAN' : 'ID SALURAN')}\n${LINE}\n${rows.join('\n')}\n${LINE}\n_Tekan tombol di bawah untuk menyalin._`
}

module.exports = {
  name: 'idch', alias: ['cekidch', 'idsaluran', 'idchannel', 'cekidsaluran', 'infoch', 'infosaluran', 'infochannel'],
  category: 'saluran', cmds: ['idch', 'infoch'], noLimit: true,
  desc: 'Cek ID saluran WhatsApp lewat link salurannya (.infoch untuk info lengkap)',
  run: async ({ sock, m, reply, text, prefix, command }) => {
    const detail = ['infoch', 'infosaluran', 'infochannel'].includes(command)
    const refs = CHI.collect(m, text).slice(0, 5)
    if (!refs.length) return reply(`${ST.B('CEK ID SALURAN')}\n${LINE}\nTempel link salurannya, nanti muncul ID-nya.\n\n${prefix}idch <link saluran>\n${prefix}infoch <link saluran>  : info lengkap\n\nContoh:\n${prefix}idch https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX\n\n_Bisa juga reply pesan yang berisi link saluran, atau pesan yang diteruskan dari saluran._`)
    for (const ref of refs) {
      let c
      try { c = await CHI.fetch(sock, ref) } catch (e) { console.log('[idch]', e.message); await reply(`Saluran ${ref.code ? 'dengan kode ' + ref.code : ref.jid} tidak ditemukan.\n_Cek lagi link atau ID-nya, dan pastikan salurannya masih ada._`); continue }
      const txt = body(c, detail)
      const btns = [copyBtn('Salin ID', 'copy_chid', c.id)]
      if (c.code) btns.push(copyBtn('Salin Tautan', 'copy_chlink', `https://whatsapp.com/channel/${c.code}`))
      try { await ui.sendInteractive(sock, m, null, txt, global.settingsDefault.botname, btns) } catch (e) { console.log('[idch tombol]', e.message); await reply(txt) }
    }
  },
}
