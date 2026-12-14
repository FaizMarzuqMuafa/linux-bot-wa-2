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
import { jpmGroups, jpmCfg, jpmJobs } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  const onoff = v => (v ? '🟢 Aktif' : '🔴 Nonaktif')

  let handler = async (m, { sock, reply }) => {
      const jobs = jpmJobs()
      const cfg = jpmCfg()

      let total = 0
      let banned = 0
      try {
          total = Object.keys(await sock.groupFetchAllParticipating()).length
          banned = Object.values(global.db.groups || {}).filter(g => g.banned).length
      } catch {}

      return reply(
          `*▢ STATUS JPM*\n` +
          `• Auto JPM : ${onoff(jobs.autoJpm)}\n` +
          `• Auto JPM Tag : ${onoff(jobs.autoJpmTag)}\n` +
          `• Auto SWGC : ${onoff(jobs.autoSwgc)}\n` +
          `• Push Kontak : ${onoff(jobs.pushRunning)}\n` +
          `• Delay JPM : ${cfg.delayJpm}ms\n` +
          `• Delay JPM Tag : ${cfg.delayJpmTag}ms\n` +
          `• Delay Auto SWGC : ${cfg.delayAutoSwgc}ms\n` +
          `• Delay Push Kontak : ${cfg.delayPushKontak}ms\n` +
          `• Total grup : ${total} grup\n` +
          `• Grup banchat (dilewati) : ${banned} grup`
      )
  }

  handler.command = ['jpmstatus']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/jpmstatus", feature)

let handler = (m, ctx) => rbRun("jpm/jpmstatus", m, ctx)

handler.command = ['jpmstatus']
handler.tags = ['jpm']
handler.owner = true

export default handler
