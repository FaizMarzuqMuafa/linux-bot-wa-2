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

import { getMeta, botMember, waError } from '../../lib/platform/whatsapp/client.js'
import { restoreBackup } from '../../lib/features/group/group-guard.js'
import { gdata, save, logMod } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { sock, prefix, jid, sender, reply }) => {
    try {
        const g = gdata(jid)
        const meta = await getMeta(sock, jid, true)
        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        if (!g.lockdown?.on) return reply('Grup tidak sedang dalam lockdown.')
        const prev = g.lockdown.prev || {}
        await sock.groupSettingUpdate(jid, prev.announce ? 'announcement' : 'not_announcement').catch(() => null)
        await sock.groupSettingUpdate(jid, prev.restrict ? 'locked' : 'unlocked').catch(() => null)
        if (!prev.approval) await sock.groupJoinApprovalMode(jid, 'off').catch(() => null)
        const restored = restoreBackup(jid, g.lockdown.backup)
        if (prev.newbie) g.newbie = prev.newbie
        else delete g.newbie
        delete g.lockdown
        save()
        logMod(jid, sender, 'unlockdown', 'selesai')
        return reply(`✅ *LOCKDOWN SELESAI*\nPengaturan grup dan penjagaan dikembalikan seperti sebelum lockdown.${restored ? '' : '\n(Backup penjagaan tidak ditemukan, cek ' + prefix + 'gsetting)'}`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['unlockdown']
handler.help = ['unlockdown']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
