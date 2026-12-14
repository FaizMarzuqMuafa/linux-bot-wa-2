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
import { getMeta, findMember, memberId } from '../../lib/platform/whatsapp/client.js'
import { sleep } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const ALIVE = new Set(['available', 'composing', 'recording'])

  async function onlineMembers(sock, meta) {
      const online = new Set()
      const onPresence = ({ presences = {} }) => {
          for (const [who, p] of Object.entries(presences)) {
              if (ALIVE.has(p?.lastKnownPresence)) online.add(findMember(meta, who)?.id || who)
          }
      }

      sock.ev.on('presence.update', onPresence)
      try {
          const members = meta.participants.slice(0, 150)
          for (let i = 0; i < members.length; i += 25) {
              await Promise.all(members.slice(i, i + 25).map(p => sock.presenceSubscribe(p.id).catch(() => null)))
          }
          await sleep(4000)
      } finally {
          sock.ev.off('presence.update', onPresence)
      }
      return [...online]
  }

  let handler = async (m, { sock, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)

      const list = await onlineMembers(sock, meta)
      if (!list.length) return reply('Tidak ada member yang terdeteksi online.\n\n_Hasil bergantung pada pengaturan privasi masing-masing member._')
      return reply(
          `*▢ ONLINE* (${list.length})\n${list.map(id => `-▢ @${memberId(id)}`).join('\n')}\n\n_Hanya yang terdeteksi, tergantung privasi masing-masing._`,
          { mentions: list }
      )
  }

  handler.command = ['listonline']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/listonline", feature)

let handler = (m, ctx) => rbRun("group/listonline", m, ctx)

handler.command = ['listonline']
handler.tags = ['group']
handler.group = true

export default handler
