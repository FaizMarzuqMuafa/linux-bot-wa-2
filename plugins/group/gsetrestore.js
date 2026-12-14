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

import { waError } from '../../lib/platform/whatsapp/client.js'
import { restoreBackup } from '../../lib/features/group/group-guard.js'

let handler = async (m, ctx) => {
    const { text = '', jid, prefix, reply } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const g = () => global.db.groups?.[jid] || {}

    try {
        const code = (sub || g().lastBackup || '').toLowerCase()
        if (!code) return reply(`Belum ada backup. Buat dulu dengan ${p}gsetbackup`)
        const b = restoreBackup(jid, code)
        if (!b) return reply(`Kode backup *${code}* tidak ditemukan.`)
        return reply(`✅ Setting dipulihkan dari backup *${code}*${b.name ? ` (${b.name})` : ''}.\nLihat hasilnya: ${p}gsetting`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['gsetrestore']
handler.help = ['gsetrestore [kode]']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
