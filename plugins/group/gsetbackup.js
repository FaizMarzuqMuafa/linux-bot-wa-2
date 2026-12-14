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

import { getMeta, waError } from '../../lib/platform/whatsapp/client.js'
import { saveBackup } from '../../lib/features/group/group-guard.js'

let handler = async (m, ctx) => {
    const { sock, jid, prefix, reply } = ctx
    const p = prefix || '.'

    try {
        const meta = await getMeta(sock, jid).catch(() => null)
        const { code, count } = saveBackup(jid, meta?.subject)
        return reply(`💾 Backup setting tersimpan (${count} kelompok setting).\nKode: *${code}*\n\nPulihkan di grup ini: ${p}gsetrestore\nSalin ke grup lain: kirim *${p}gsetrestore ${code}* di grup tujuan (harus admin).\n_Daftar member (trusted, blacklist, warn, mute) tidak ikut disalin._`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['gsetbackup']
handler.help = ['gsetbackup']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
