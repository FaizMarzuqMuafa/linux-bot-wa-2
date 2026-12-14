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

import { groupData, save, num, parseDuration, formatDuration, rupiah, rememberSock } from '../../lib/features/group/group-social.js'
import '../../lib/features/group/commands/giveaway-core.js'

let handler = async (m, { sock, text, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const gd = groupData(jid)
    const g = gd.giveaway
    const active = g && !g.done

    if (!isAdmin && !isOwner) return reply(global.mess.admin)
    if (active) return reply(`Masih ada giveaway berjalan (hadiah: ${g.prize}). Akhiri dengan ${prefix}gaend`)
    const [prize, dur, win] = String(text).split('|').map(s => s.trim())
    const ms = parseDuration(dur)
    if (!prize || !ms) return reply(`Format:\n${prefix}giveaway Hadiah | 10m | 2\n\n• Durasi: 30s, 10m, 2h, 1d\n• Pemenang opsional (default 1)\n• Hadiah angka (50000) = otomatis jadi uang RPG`)
    const winners = Math.min(Math.max(parseInt(win) || 1, 1), 20)
    gd.giveaway = { prize, until: Date.now() + ms, winners, users: {}, by: num(m.sender), done: false }
    save()
    return reply(`🎁 *GIVEAWAY DIMULAI!*\n\nHadiah : ${/^\d+$/.test(prize) ? '💰 ' + rupiah(prize) : prize}\nPemenang : ${winners}\nBerakhir : ${formatDuration(ms)} lagi\n\nIkut dengan mengetik *${prefix}ikut*`)
}

handler.command = ['giveaway']
handler.help = ['giveaway Hadiah | durasi | pemenang']
handler.tags = ['group']
handler.group = true

export default handler
