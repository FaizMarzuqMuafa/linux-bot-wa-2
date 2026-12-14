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
import * as C from '../../lib/services/panel/panel-api.js'
import * as UI from '../../lib/services/panel/panel-ui.js'
import { getMeta } from '../../lib/platform/whatsapp/client.js'
import { pickTargetJid, resolveIds } from '../../lib/security/access-control.js'
import { recordRole } from '../../lib/services/panel/activity-log.js'

const feature = async ({ rbG, rbLib }) => {
  const { bold: B } = UI

  const MAP = {
      addresellerp: ['reseller', 2, true], delresellerp: ['reseller', 2, false],
      addadminp: ['admin', 3, true], deladminp: ['admin', 3, false],
      addptp: ['pt', 4, true], delptp: ['pt', 4, false],
      addownp: ['owner', 5, true], delownp: ['owner', 5, false]
  }
  const NEED = { 2: 'Admin Panel ke atas', 3: 'PT Panel ke atas', 4: 'Owner Panel ke atas', 5: 'owner bot' }

  function listAll(reply, prefix) {
      const rows = []
      let total = 0
      for (const r of [...C.ROLES].reverse()) {
          const list = C.listRole(r)
          total += list.length
          rows.push(`${B(C.ROLE_LABEL[r])} (${list.length})`, ...(list.length ? list.map((n, i) => `${i + 1}. +${n}`) : ['—']), '')
      }
      return reply([`☾ ${B('PENJUAL PANEL')}`, UI.LINE, ...rows, UI.LINE, `Total ${total} orang`, `Tambah: ${prefix}addresellerp 628xxx`].join('\n'))
  }

  let handler = async (m, { sock, text, prefix, command, reply, isOwner }) => {
      const meta = m.isGroup ? await getMeta(sock, m.chat).catch(() => null) : null
      const actorRole = await C.roleOf(sock, m.sender, isOwner, meta)

      if (command === 'listseller' || command === 'premlist') {
          if (!actorRole) return reply('Daftar penjual hanya untuk penjual panel.')
          return listAll(reply, prefix)
      }

      const [role, need, adding] = MAP[command]
      if (C.rankOf(actorRole) < need) return reply(`☾ ${B('AKSES DITOLAK')}\nPerintah ini khusus ${NEED[need]}.`)

      const target = pickTargetJid(m, text)
      if (!target) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} 628xxx\nAtau tag orangnya / reply pesannya.`)

      const number = await C.numberOf(sock, target, meta)
      const label = C.ROLE_LABEL[role]
      const by = await C.numberOf(sock, m.sender, meta).catch(() => '')
      if (adding) {
          const ok = C.addRole(role, number)
          recordRole({ action: 'add', role, number, by, byRole: actorRole, ok })
          return reply(ok ? `☾ ${B('BERHASIL')}\n+${number} sekarang ${label}.` : `+${number} sudah menjadi ${label}.`)
      }
      const ids = await resolveIds(sock, target, meta)
      const ok = C.delRole(role, [number, ...ids])
      recordRole({ action: 'del', role, number, by, byRole: actorRole, ok })
      return reply(ok ? `☾ ${B('BERHASIL')}\n+${number} dicabut dari ${label}.` : `+${number} bukan ${label}.`)
  }

  handler.command = ['panelrole', 'listseller', 'premlist']
  handler.as = 'listseller'
  handler.help = ['addresellerp', 'addadminp', 'addptp', 'addownp', 'panelrole listseller']
  handler.tags = ['panel']

  handler.native = true
  return handler
}

rbRegister("panel/panelrole", feature)

let handler = (m, ctx) => rbRun("panel/panelrole", m, ctx)

handler.command = ['panelrole', 'listseller', 'premlist']
handler.help = ['addresellerp', 'addadminp', 'addptp', 'addownp', 'panelrole listseller']
handler.tags = ['panel']
handler.as = 'listseller'

export default handler
