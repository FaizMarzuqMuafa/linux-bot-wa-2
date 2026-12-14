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

import { save, num, rememberSock } from '../../lib/features/group/group-social.js'
import { getPoll } from '../../lib/features/group/commands/poll-core.js'

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    rememberSock(sock)
    const p = await getPoll(jid, sock, reply, prefix)
    if (!p) return
    const me = num(m.sender)

    if (p.closed) return reply('Polling sudah ditutup.')
    const n = parseInt(text)
    if (!n || n < 1 || n > p.options.length) return reply(`Pilih nomor 1-${p.options.length}. Contoh: ${prefix}pilih 1`)
    const changed = me in p.votes
    p.votes[me] = n - 1
    save()
    return reply(`${changed ? 'Pilihan diganti' : 'Suara tercatat'}: *${p.options[n - 1]}* ✅`)
}

handler.command = ['pilih']
handler.help = ['pilih <nomor>']
handler.tags = ['group']
handler.group = true

export default handler
