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

import { gdata, save } from '../../lib/features/group/admin-tools.js'

const MAX_NOTES = 50
const nameOk = (n) => /^[a-z0-9_-]{1,30}$/.test(n)

let handler = async (m, { text, prefix, jid, sender, reply }) => {
    const g = gdata(jid)
    const notes = (g.notes ||= {})
    const raw = String(text || '').trim()
    const name = (raw.split(/\s+/)[0] || '').toLowerCase()
    const body = raw.slice(raw.split(/\s+/)[0].length).trim()

    if (!name) return reply(`Contoh:\n${prefix}addnote jadwal Piket hari Senin: Andi\n\nAtau reply teks lalu ketik ${prefix}addnote jadwal`)
    if (!nameOk(name)) return reply('Nama catatan hanya huruf kecil, angka, - dan _ (maks 30 karakter).')
    const value = body || m.quoted?.text || ''
    if (!value) return reply('Isi catatannya belum ditulis.')
    if (!notes[name] && Object.keys(notes).length >= MAX_NOTES) return reply(`Maksimal ${MAX_NOTES} catatan per grup.`)
    notes[name] = { text: value.slice(0, 3000), by: sender, at: Date.now() }
    save()
    return reply(`✅ Catatan *${name}* disimpan. Baca dengan ${prefix}note ${name}`)
}

handler.command = ['addnote']
handler.help = ['addnote <nama> <isi>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
