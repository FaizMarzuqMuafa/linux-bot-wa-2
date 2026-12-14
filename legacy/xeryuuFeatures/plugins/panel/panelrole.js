/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const C = require('../../lib/panelcore'), UI = require('../../lib/panelui'), DV = require('../../lib/dev')
const { B } = require('../../lib/style')

const MAP = {
  addresellerp: ['reseller', 2, true], delresellerp: ['reseller', 2, false],
  addadminp: ['admin', 3, true], deladminp: ['admin', 3, false],
  addptp: ['pt', 4, true], delptp: ['pt', 4, false],
  addownp: ['owner', 5, true], delownp: ['owner', 5, false],
}
const RANKNAME = { 2: 'Admin Panel ke atas', 3: 'PT Panel ke atas', 4: 'Owner Panel ke atas', 5: 'owner bot' }

async function listAll(ctx) {
  const { reply, prefix } = ctx, rows = []
  let total = 0
  for (const r of [...C.ROLES].reverse()) {
    const l = C.listRole(r); total += l.length
    rows.push(`${B(C.ROLE_LABEL[r])} (${l.length})`, ...(l.length ? l.map((j, i) => `${i + 1}. +${C.num(j)}`) : ['—']), '')
  }
  return reply(['𓂀 ' + B('PENJUAL PANEL'), UI.LINE, ...rows, UI.LINE, `Total ${total} orang`, `Tambah: ${prefix}addresellerp 628xxx`].join('\n'))
}

module.exports = {
  name: 'panelrole', category: 'panel', menuCat: 'hosting', alwaysAllow: true, noLimit: true,
  alias: [...Object.keys(MAP), 'listseller', 'premlist'],
  cmds: [...Object.keys(MAP), 'listseller'],
  desc: 'Atur peran penjual panel: reseller, admin, PT, dan owner panel',
  run: async (ctx) => {
    const { sock, m, command, args, prefix, reply, isCreator } = ctx
    const role = C.roleOf(m.sender, isCreator), rank = C.rankOf(role)
    if (command === 'listseller' || command === 'premlist') {
      if (rank < 2) return reply(`𓂀 ${B('AKSES DITOLAK')}\nDaftar penjual hanya untuk Admin Panel ke atas.`)
      return listAll(ctx)
    }
    const def = MAP[command]; if (!def) return
    const [target, need, adding] = def
    if (rank < need) return reply(`𓂀 ${B('AKSES DITOLAK')}\nPerintah ini khusus ${RANKNAME[need]}.`)
    const t = DV.resolve(m, args).jids[0]
    if (!t) return reply(`Tandai orangnya, reply pesannya, atau tulis nomornya.\nContoh : ${prefix}${command} 628123456789`)
    if (adding) {
      try { const r = await sock.onWhatsApp(C.num(t) + '@s.whatsapp.net'); if (Array.isArray(r) && r.length === 0) return reply('Nomor itu tidak terdaftar di WhatsApp.') } catch {}
      if (!C.addRole(target, t)) return reply(`+${C.num(t)} sudah menjadi ${C.ROLE_LABEL[target]}.`)
      return sock.sendMessage(m.chat, { text: `𓂀 ${B('PERAN DITAMBAH')}\n${UI.LINE}\n@${C.num(t)} sekarang *${C.ROLE_LABEL[target]}*.`, mentions: [C.pn(t)] }, { quoted: m })
    }
    if (!C.delRole(target, t)) return reply(`+${C.num(t)} bukan ${C.ROLE_LABEL[target]}.`)
    return sock.sendMessage(m.chat, { text: `𓂀 ${B('PERAN DICABUT')}\n${UI.LINE}\n@${C.num(t)} bukan lagi *${C.ROLE_LABEL[target]}*.`, mentions: [C.pn(t)] }, { quoted: m })
  },
}
