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

import { gdata, save, wibParts, onParticipants, partJid, userOf, logMod } from '../../lib/features/group/admin-tools.js'

onParticipants('modlog', async (sock, update) => {
    const author = update?.author
    if (!author || !['promote', 'demote', 'remove', 'add'].includes(update.action)) return
    const bots = [sock.user?.id, sock.user?.lid].filter(Boolean).map(id => userOf(sock.decodeJid(id)))
    if (bots.includes(userOf(author))) return
    const targets = (update.participants || []).map(partJid).filter(Boolean)
    if (targets.some(j => userOf(j) === userOf(author))) return
    logMod(update.id, author, update.action, targets.map(userOf).join(', '))
})

const short = (jid) => String(jid || '').split('@')[0].split(':')[0]

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const log = (g.modlog ||= { on: true, items: [] })
    const arg = String(text || '').trim().toLowerCase()

    if (arg === 'on' || arg === 'off') {
        log.on = arg === 'on'
        save()
        return reply(`Pencatatan tindakan admin: *${arg.toUpperCase()}*`)
    }

    if (arg === 'clear') {
        log.items = []
        save()
        return reply('🗑️ Catatan tindakan admin dikosongkan.')
    }

    const n = Math.min(Math.max(parseInt(arg) || 15, 1), 40)
    const items = (log.items || []).slice(-n).reverse()
    if (!items.length) return reply(`Belum ada catatan.\nStatus pencatatan: *${log.on === false ? 'OFF' : 'ON'}*`)

    const mentions = [...new Set(items.map(i => i.by).filter(j => String(j).includes('@')))]
    const lines = items.map(i => {
        const who = i.by ? `@${short(i.by)}` : 'sistem'
        return `• ${wibParts(i.t).label}  ${who}  *${i.act}*${i.d ? `  ${i.d}` : ''}`
    })
    return reply(
        `*▢ MODLOG* (${items.length} terakhir, WIB)\n${lines.join('\n')}\n\n_${prefix}modlog 30 | ${prefix}modlog on/off | ${prefix}modlog clear_`,
        { mentions }
    )
}

handler.command = ['modlog']
handler.help = ['modlog [jumlah]', 'modlog on/off', 'modlog clear']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
