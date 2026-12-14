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

import { groupData, save, num, parseDuration, rememberSock } from '../../lib/features/group/group-social.js'
import { render } from '../../lib/features/group/commands/poll-core.js'

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    rememberSock(sock)
    const gd = groupData(jid)
    const p = gd.poll
    const me = num(m.sender)

    if (!text) return reply(`Format:\n${prefix}poll Judul | Opsi A | Opsi B | Opsi C | 10m\n\nBatas waktu opsional di bagian terakhir (30s, 10m, 2h, 1d).`)
    if (p && !p.closed && (!p.until || p.until > Date.now())) return reply(`Masih ada polling aktif di grup ini.\nLihat: ${prefix}pollhasil  •  Tutup: ${prefix}pollstop`)
    const parts = text.split('|').map(s => s.trim()).filter(Boolean)
    let until = null
    if (parts.length > 3 && parseDuration(parts[parts.length - 1])) until = Date.now() + parseDuration(parts.pop())
    const [title, ...options] = parts
    if (!title || options.length < 2) return reply('Minimal 1 judul dan 2 opsi, dipisah tanda |')
    if (options.length > 10) return reply('Maksimal 10 opsi.')
    gd.poll = { title, options, votes: {}, by: me, until, closed: false, at: Date.now() }
    save()
    return reply(`${render(gd.poll)}\n\nPilih dengan *${prefix}pilih <nomor>*`)
}

handler.command = ['poll']
handler.help = ['poll Judul | Opsi A | Opsi B | 10m']
handler.tags = ['group']
handler.group = true

export default handler
