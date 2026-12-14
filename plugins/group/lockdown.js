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
import { applyPreset, saveBackup } from '../../lib/features/group/group-guard.js'
import { gdata, save, logMod } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { sock, prefix, jid, sender, reply }) => {
    try {
        const g = gdata(jid)
        const meta = await getMeta(sock, jid, true)
        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        if (g.lockdown?.on) return reply(`Grup sudah dalam lockdown. Akhiri dengan ${prefix}unlockdown`)
        const backup = saveBackup(jid, 'lockdown').code
        g.lockdown = {
            on: true, at: Date.now(), by: sender, backup,
            prev: {
                announce: !!meta.announce, restrict: !!meta.restrict, approval: !!meta.joinApprovalMode,
                newbie: g.newbie ? JSON.parse(JSON.stringify(g.newbie)) : null
            }
        }
        save()
        await sock.groupSettingUpdate(jid, 'announcement').catch(() => null)
        await sock.groupSettingUpdate(jid, 'locked').catch(() => null)
        if (!meta.joinApprovalMode) await sock.groupJoinApprovalMode(jid, 'on').catch(() => null)
        applyPreset(jid, 'ketat')
        g.newbie = { ...(g.newbie || {}), on: true, hours: 24, block: ['link', 'media', 'sticker', 'kontak'], joined: g.newbie?.joined || {} }
        save()
        logMod(jid, sender, 'lockdown', 'aktif')
        return reply(
            `🚨 *LOCKDOWN AKTIF*\n-▢ Grup ditutup (hanya admin yang bisa chat)\n-▢ Info grup dikunci untuk admin\n-▢ Member baru harus disetujui admin\n-▢ Penjagaan ketat dinyalakan\n-▢ Member baru dibatasi 24 jam\n\nAkhiri dengan *${prefix}unlockdown*, semua pengaturan dikembalikan seperti sebelumnya.`
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['lockdown']
handler.help = ['lockdown']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
