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

import { normNum, processRequests } from '../../lib/features/group/commands/accreq-core.js'

const isJoinForm = (tokens) => tokens.length > 0 && tokens.every(t =>
    /^(all|semua|everyone)$/i.test(t) || /^\d{1,4}$/.test(t) || normNum(t).length >= 8)

async function storeAcc(m, ctx) {
    const mod = await import('../store/acc.js').catch(() => null)
    const run = mod?.default
    if (typeof run !== 'function') return ctx.reply(`Format: ${ctx.prefix || '.'}acc <all|jumlah|nomor>   (terima permintaan masuk grup)`)
    if (run.owner && !ctx.isOwner) return ctx.reply(global.mess?.owner || 'Khusus owner.')
    return run(m, ctx)
}

let handler = async (m, ctx) => {
    const { text, jid, isOwner, isAdmin } = ctx
    const isGroup = String(jid || '').endsWith('@g.us')

    const tk = String(text || '').split(/[\s,;]+/).filter(Boolean)
    if (!isGroup || !isJoinForm(tk)) return storeAcc(m, ctx)
    if (!isAdmin && !isOwner) return

    return processRequests(m, ctx)
}

handler.command = ['acc']
handler.help = ['acc <all|jumlah|nomor>']
handler.tags = ['group']

export default handler
