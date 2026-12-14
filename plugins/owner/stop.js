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
import { execSync } from 'child_process'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const managed = 'pm_id' in process.env
      await reply(`🛑 *BOT DIMATIKAN*\n\nProses bot dihentikan.${managed ? '' : ' Nyalakan lagi manual lewat terminal atau panel.'}`).catch(() => null)
      setTimeout(() => {
          if (managed) {
              try {
                  execSync(`pm2 stop ${process.env.pm_id}`, { stdio: 'ignore' })
              } catch {}
          }
          process.exit(0)
      }, 1500)
  }

  handler.command = ['stop', 'shutdown', 'kill']
  handler.help = ['stop']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/stop", feature)

let handler = (m, ctx) => rbRun("owner/stop", m, ctx)

handler.command = ['stop', 'shutdown', 'kill']
handler.help = ['stop']
handler.tags = ['owner']
handler.owner = true

export default handler
