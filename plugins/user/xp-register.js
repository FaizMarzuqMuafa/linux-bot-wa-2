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
import { adapt } from '../../lib/core/plugin-engine.js'
import { createHash } from 'crypto'
import fs from 'fs'
import path from 'path'
import moment from 'moment-timezone'

const feature = async ({ rbG, rbLib }) => {
  const AGE_MIN = 15
  const AGE_MAX = 30

  const Reg = /^([\p{L}\p{N}_\s]+?)\s*[,.|:\/-]\s*(\d{1,3})$/iu

  const cleanName = (raw) =>
    String(raw || '')
      .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 30)

  const randomAge = () => Math.floor(Math.random() * (AGE_MAX - AGE_MIN + 1)) + AGE_MIN


  const FALLBACK_PFP = path.join(process.cwd(), 'media', 'avatar_contact.png')

  const getProfilePic = async (conn, jid) => {
    try {
      const url = await conn.profilePictureUrl(jid, 'image')
      if (url) return { url }
    } catch {}
    try { return fs.readFileSync(FALLBACK_PFP) } catch {}
    return null
  }

  let handler = async (m, { text, usedPrefix, command, conn }) => {
    const p = usedPrefix
    const user = global.db.data.users[m.sender]
    const sn = createHash('md5').update(m.sender).digest('hex')
    const arg = String(text || '').trim()
    const lower = arg.toLowerCase()

    const sendText = async (body, image) => {
      if (image) {
        try { return await conn.sendMessage(m.chat, { image, caption: body }, { quoted: m }) } catch {}
      }
      return m.reply(body)
    }

    const waName = () => {
      const name = cleanName(m.pushName)
      if (name && name.toLowerCase() !== 'unknown') return name
      return String(m.sender).split('@')[0]
    }

    const exampleName = () => waName().replace(/[^\p{L}\p{N}_\s]/gu, '').replace(/\s+/g, ' ').trim() || 'nama'

    const finish = async (name, age, via) => {
      const d = new Date()
      const week = d.toLocaleDateString('id', { weekday: 'long' })
      const date = d.toLocaleDateString('id', { day: 'numeric', month: 'long', year: 'numeric' })
      const time = moment.tz('Asia/Jakarta').format('HH:mm:ss')

      user.name = name
      user.age = age
      user.regTime = +new Date()
      user.registered = true

      const caption = `
PENDAFTARAN BERHASIL

Nama : ${name}
Umur : ${age}
SN   : ${sn}
Cara : ${via}

Tanggal : ${week}, ${date}
Waktu   : ${time}

Data berhasil disimpan di ${global.namebot || 'Bot'}
`.trim()

      const pfp = await getProfilePic(conn, m.sender)

      return sendText(
        `${caption}\n\n▢ ${p}menu — 📋 Menu Utama\n📋 Salin SN: ${sn}`, pfp
      )
    }

    if (user.registered) {
      return sendText(
        `Kamu sudah terdaftar di ${global.namebot || 'Bot'}\n\nNama : ${user.name}\nUmur : ${user.age}\nSN   : ${sn}\n\n▢ ${p}menu — 📋 Menu Utama\n📋 Salin SN: ${sn}\n▢ ${p}unreg — 🗑 Hapus Data (Unreg)`)
    }

    if (!arg) {
      return sendText(
        `${`*PENDAFTARAN*\n\n` +
        `Hanya user yang terdaftar yang datanya disimpan di database.\n\n` +
        `⚡ *Otomatis* — pakai nama WhatsApp kamu (*${waName()}*), umur diacak ${AGE_MIN}–${AGE_MAX}\n` +
        `✍️ *Manual* — tentukan nama dan umur sendiri`}\n\n▢ ${p}daftar auto — ⚡ Daftar Otomatis\n▢ ${p}daftar manual — ✍️ Daftar Manual`)
    }

    if (['auto', 'otomatis'].includes(lower)) {
      return finish(waName(), randomAge(), 'Otomatis')
    }

    if (lower === 'manual') {
      return sendText(
        `${`*DAFTAR MANUAL*\n\n` +
        `Kirim dengan format:\n*${p}${command} nama,umur*\n\n` +
        `Contoh: *${p}${command} ${exampleName()},17*\n\n` +
        `Salin format di bawah lalu ganti nama dan umurnya. Umur harus 5–100.`}\n\n📋 Salin Format: ${p}${command} ${exampleName()},17\n▢ ${p}daftar auto — ⚡ Daftar Otomatis`)
    }

    if (!Reg.test(arg)) {
      return sendText(
        `Format salah.\n\nContoh: *${p}${command} yannrzy,17*\nAtau pilih salah satu perintah di bawah.\n\n▢ ${p}daftar auto — ⚡ Daftar Otomatis\n▢ ${p}daftar manual — ✍️ Daftar Manual`)
    }

    let [, name, ageStr] = arg.match(Reg)
    name = name.trim()
    const age = parseInt(ageStr)

    if (!name || !age) return m.reply('Nama atau umur tidak valid')
    if (name.length > 100) return m.reply('Nama maksimal 100 karakter')
    if (age < 5 || age > 100) return m.reply('Umur harus 5 - 100')

    return finish(name, age, 'Manual')
  }

  handler.help = ['xp-register']
  handler.tags = ['user']
  handler.command = ['xp-register', 'daftar']

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/xp-register", feature)

let handler = (m, ctx) => rbRun("user/xp-register", m, ctx)

handler.command = ['xp-register', 'daftar']
handler.help = ['xp-register']
handler.tags = ['user']

export default handler
