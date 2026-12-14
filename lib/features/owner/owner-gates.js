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

import { parseCommand } from '../../core/plugin-engine/plugin-loader.js'
import { getMeta, isAdminJid } from '../../platform/whatsapp/client.js'
import { ownerSet, fmtSpan, numOf } from './owner-tools.js'

const notices = new Map()

const throttle = (key, ms) => {
    const now = Date.now()
    if (now - (notices.get(key) || 0) < ms) return false
    notices.set(key, now)
    if (notices.size > 500) notices.delete(notices.keys().next().value)
    return true
}

export async function ownerGate(sock, m, { isGroup, jid, fromSelf = false }) {
    const afk = ownerSet().botafk
    const lock = ownerSet().onlythisgrup
    const onlyAdmin = global.onlyadmin === true
    if (!afk?.active && !lock?.jid && !onlyAdmin) return false

    const cmd = parseCommand(m.body || '')
    if (!cmd.isCmd) return false

    if (afk?.active && !fromSelf) {
        if (throttle(`afk|${jid}`, 10 * 60 * 1000)) {
            await m.reply(`💤 *BOT SEDANG AFK*\n\nAlasan : ${afk.reason || 'AFK'}\nSejak  : ${fmtSpan(Date.now() - afk.since)} lalu\n\nCommand tidak dilayani sampai owner kembali.`).catch(() => null)
        }
        return true
    }

    if (isGroup && lock?.jid && jid !== lock.jid) {
        if (throttle(`lock|${jid}`, 6 * 60 * 60 * 1000)) {
            await m.reply(`🔒 Bot hanya aktif di satu grup tertentu.\n\nGabung lewat tautan berikut untuk memakai bot:\n${lock.link || '-'}`).catch(() => null)
        }
        return true
    }

    if (isGroup && onlyAdmin) {
        const meta = await getMeta(sock, jid).catch(() => null)
        const admin = !!meta && isAdminJid(meta, m.sender, m.key?.participantAlt, m.key?.participantPn)
        if (!admin) {
            if (throttle(`adm|${jid}|${numOf(m.sender)}`, 5 * 60 * 1000)) {
                await m.reply(global.mess.admin).catch(() => null)
            }
            return true
        }
    }

    return false
}

export function hasAkses(senderIds, command) {
    const table = ownerSet().akses
    if (!table) return false
    const now = Date.now()
    for (const id of senderIds) {
        const list = table[id]
        if (!Array.isArray(list)) continue
        if (list.some(a => a.cmd === String(command).toLowerCase() && (a.until === null || a.until > now))) return true
    }
    return false
}
