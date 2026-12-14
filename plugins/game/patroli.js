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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdPatroli = rpgCmd(["patroli"], async (A) => {
      const { m, XRG, isBan, XRB, XReaction, Bot, reply } = A
      switch (0) {
          default:
              {
              if (!m.isGroup) return XRG()
              if (isBan) return XRB()
              await XReaction()
                const participants = (await Bot.groupMetadata(m.chat)).participants
                if (participants.length < 4) return reply('Minimal 4 member di grup untuk menjalankan game ini!')
                const memberIDs = participants
                  .map(p => p.id)
                  .filter(id => id !== Bot.user.jid)
                const shuffled = memberIDs.sort(() => Math.random() - 0.5)
                const polisi = shuffled[0]
                const pencuri = shuffled[1]
                const tahun = Math.floor(Math.random() * 3) + 1;
                const hasil = `🚨 *Patroli Berhasil, Maling Telah Ditemukan!!*\n\n` +
                  `👮 Polisi: @${polisi.split('@')[0]}\n` +
                  `🕵 Pencuri: @${pencuri.split('@')[0]}\n\n` +
                  `!!Pencuri Ditangkap! Dan Dipenjara Selama ${tahun} tahun`

                Bot.sendMessage(m.chat, {
                  text: hasil,
                  mentions: [polisi, pencuri]
                }, { quoted: m })
              }
              break
      }
  }, { tags: 'game' })

  const __plugin = cmdPatroli


  const rbPlugin = oneCommand(__plugin, 'patroli', { subs: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("game/patroli", feature)

let handler = (m, ctx) => rbRun("game/patroli", m, ctx)

handler.command = ['patroli']
handler.help = ['patroli']
handler.tags = ['game']

export default handler
