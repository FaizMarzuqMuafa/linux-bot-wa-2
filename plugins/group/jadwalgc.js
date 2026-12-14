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

import { waError, updateGroupSetting } from '../../lib/platform/whatsapp/client.js'
import { parseHM, fmtHM } from '../../lib/features/group/group-guard.js'

const OFF = ['off', 'mati', 'nonaktif']

let handler = async (m, ctx) => {
    const { text = '', jid, prefix, reply } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const g = () => global.db.groups?.[jid] || {}

    try {
    const j = g().jadwalgc
    if (OFF.includes(sub) || sub === 'hapus') { updateGroupSetting(jid, 'jadwalgc', { open: undefined, close: undefined, last: undefined }); return reply('Jadwal buka/tutup grup dihapus.') }
    const open = raw.match(/(?:buka|open)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
    const close = raw.match(/(?:tutup|close)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
    if (open || close) {
        if ((open && parseHM(open) === null) || (close && parseHM(close) === null)) return reply('Jam tidak valid. Pakai format 24 jam, contoh 06:00 atau 22:30.')
        updateGroupSetting(jid, 'jadwalgc', { ...(open ? { open: fmtHM(open) } : {}), ...(close ? { close: fmtHM(close) } : {}) })
        const now = g().jadwalgc
        return reply(`🕒 *JADWAL GRUP* (WIB)\n🔓 Buka : ${now.open || '-'}\n🔒 Tutup : ${now.close || '-'}\n\n_Bot harus admin. Hapus: ${p}jadwalgc off_`)
    }
    return reply(`🕒 *JADWAL GRUP* (WIB)\n🔓 Buka : ${j?.open || '-'}\n🔒 Tutup : ${j?.close || '-'}\n\n${p}jadwalgc buka 06:00 tutup 22:00\n${p}jadwalgc tutup 23:00  (ubah salah satu)\n${p}jadwalgc off\n_Tiap hari, waktu WIB. Untuk tutup sementara pakai ${p}closegc 30m._`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['jadwalgc']
handler.help = ['jadwalgc buka 06:00 tutup 22:00']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
