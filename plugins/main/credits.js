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
import fs from 'fs'
import path from 'path'

const n3 = '\n\n', n1 = '\n'
const x9 = '• Hazel', x2 = '◈ Base'
const k4 = '• All Users'
const z1 = '◈ Special Thanks'

const feature = async ({ rbG, rbLib }) => {
  const q7 = '> not by code."'
  const t0 = path.join(process.cwd(), 'media', 'thumbnail.jpg')
  const m5 = '• ZansPiw', m1 = '• YannRzy / YanXian'
  const p8 = '• /baileys/7.0.0-rc14'
  const d1 = '◈ Developer'
  const i3 = '• VPS Providers'
  const s6 = '• My Family'

// HAPUS CREDITS GW DOAIN MANDUL SEUMUR HIDUP, GA GW MAAFIN DI AKHIRAT

  const w9 = '• Arthazy'
  const o2 = '• Zass Desuta'
  const l1 = '◈ Library', l2 = '• whiskeysockets'
  const e8 = '• Everyone who helped this project grow.'
  const c0 = '◈ Contributors'
  const u4 = '• Baileys', u5 = '• All Contributors'
  const r2 = '• YannRzy Tech'
  const g7 = '━━━━━━━━━━━━━━━━━━━━'
  const h1 = '╭━━━〔 ✦ PROJECT CREDITS ✦ 〕━━━⬣'
  const f9 = '*"Every line of code has a story. Thanks for being part of it."* ❤️'
  const a2 = '• API Providers'
  const q1 = '> "Open Source is built by people,'
  const j6 = '◈ Infrastructure'
  const y3 = '• Testers'
  const b4 = 'https://devcukurukuk.biz.id'
  const v7 = '• All Supporters'

  const CAPTION =
    h1 + n3 +
    q1 + n1 + q7 + n3 +
    d1 + n1 + r2 + n1 + b4 + n3 +
    x2 + n1 + o2 + n3 +
    l1 + n1 + l2 + n1 + p8 + n3 +
    c0 + n1 + m1 + n1 + m5 + n1 + w9 + n1 + x9 + n1 + u4 + n1 + u5 + n3 +
    j6 + n1 + a2 + n1 + i3 + n1 + y3 + n3 +
    z1 + n1 + v7 + n1 + k4 + n1 + s6 + n1 + e8 + n3 +
    g7 + n3 +
    f9 + n1

  let handler = async (m, { sock, reply }) => {
      try {
          return await sock.sendMessage(m.chat, { image: fs.readFileSync(t0), caption: CAPTION.trim() }, { quoted: m })
      } catch (e) {
          console.log('[tqto] gagal kirim foto:', e.message)
          return reply(CAPTION.trim())
      }
  }

  handler.help = ['tqto']
  handler.tags = ['main']
  handler.command = ['tqto', 'thanks', 'credits']
  handler.native = true
  return handler
}

rbRegister("main/tqto", feature)

let handler = (m, ctx) => rbRun("main/tqto", m, ctx)

handler.command = ['tqto', 'thanks', 'credits']
handler.help = ['tqto']
handler.tags = ['main']

export default handler
