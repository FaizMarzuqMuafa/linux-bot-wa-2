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

import { getMeta, memberId, waError } from '../../lib/platform/whatsapp/client.js'

let handler = async (m, { sock, text, prefix, jid, sender, reply }) => {
    if (!m.quoted?.id) return reply(`Reply pesan yang mau dilaporkan, lalu ketik ${prefix}lapor <alasan>`)

    try {
        const meta = await getMeta(sock, jid)
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
        const admins = (meta.participants || []).filter(p => p.admin && ![p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(memberId).some(k => me.includes(k)))
        if (!admins.length) return reply('Tidak ada admin yang bisa dikirimi laporan.')

        const snippet = (m.quoted.text || `[${String(m.quoted.mtype || 'media').replace('Message', '')}]`).slice(0, 300)
        const body =
            `🚨 *LAPORAN PESAN*\n` +
            `Grup      : ${meta.subject || jid}\n` +
            `Pelapor   : @${memberId(sender)}\n` +
            `Terlapor  : @${memberId(m.quoted.sender)}\n` +
            `Alasan    : ${String(text || '').trim() || '-'}\n\n` +
            `Isi pesan:\n${snippet}`

        const mentions = [sender, m.quoted.sender].filter(Boolean)
        let sent = 0
        for (const p of admins) {
            const to = p.phoneNumber || p.id
            try {
                await sock.sendMessage(to, { text: body, mentions })
                sent++
            } catch {}
        }
        return reply(sent ? `✅ Laporan dikirim ke ${sent} admin lewat chat pribadi.` : 'Laporan gagal dikirim ke admin.')
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['lapor']
handler.help = ['lapor <alasan> (reply pesan)']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
