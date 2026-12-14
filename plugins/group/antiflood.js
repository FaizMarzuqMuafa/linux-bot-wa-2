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

import { gdata, save, onMessage } from '../../lib/features/group/admin-tools.js'
import { isExempt, punish } from '../../lib/features/group/group-shield.js'

const seen = new Map()

const norm = (t) => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim()

onMessage('antiflood', async (sock, m, ctx = {}) => {
    const jid = m.chat || m.key?.remoteJid
    if (!jid?.endsWith('@g.us') || m.key?.fromMe) return false
    const cfg = gdata(jid, false)?.antiflood
    if (!cfg?.on) return false
    const text = norm(m.body || m.text)
    if (text.length < 4 || /^[.!#\/]/.test(text)) return false
    if (await isExempt(sock, jid, m, ctx)) return false

    const max = Number(cfg.max) || 4
    const windowMs = (Number(cfg.sec) || 30) * 1000
    const now = Date.now()
    const bucket = seen.get(jid) || new Map()
    seen.set(jid, bucket)
    const list = (bucket.get(text) || []).filter(x => now - x.ts < windowMs)
    list.push({ ts: now, key: m.key, who: ctx.sender || m.sender })
    bucket.set(text, list)
    if (bucket.size > 300) bucket.delete(bucket.keys().next().value)
    if (list.length < max) return false

    bucket.delete(text)
    for (const x of list.slice(0, -1)) await sock.sendMessage(jid, { delete: x.key }).catch(() => null)
    await punish(sock, m, jid, 'dilarang mengirim pesan yang sama berulang kali (flood).', { warn: cfg.warn !== false, kick: !!cfg.kick }, ctx.sender)
    return true
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.antiflood ||= { on: false, max: 4, sec: 30, warn: true, kick: false })
    const [sub, a, b] = String(text || '').trim().toLowerCase().split(/\s+/)

    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        save()
        return reply(`Antiflood: *${sub.toUpperCase()}*`)
    }
    if (sub === 'set') {
        const max = parseInt(a)
        const sec = parseInt(b)
        if (!(max >= 2 && max <= 30) || !(sec >= 5 && sec <= 300)) return reply(`Format: ${prefix}antiflood set <jumlah 2-30> <detik 5-300>\nContoh: ${prefix}antiflood set 4 30`)
        cfg.max = max
        cfg.sec = sec
        save()
        return reply(`Antiflood: pesan sama ${max}x dalam ${sec} detik dianggap flood.`)
    }
    if (sub === 'warn' || sub === 'kick') {
        if (!['on', 'off'].includes(a)) return reply(`Pakai: ${prefix}antiflood ${sub} on / off`)
        cfg[sub] = a === 'on'
        save()
        return reply(`Antiflood ${sub}: *${a.toUpperCase()}*`)
    }
    return reply(
        `*▢ ANTIFLOOD*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nBatas  : ${cfg.max}x pesan sama dalam ${cfg.sec} detik\nWarn   : ${cfg.warn !== false ? 'ON' : 'OFF'}   Kick: ${cfg.kick ? 'ON' : 'OFF'}\n\n` +
        `${prefix}antiflood on / off\n${prefix}antiflood set <jumlah> <detik>\n${prefix}antiflood warn on / off\n${prefix}antiflood kick on / off\n\n_Berlaku untuk pesan yang sama dari siapa pun, termasuk beberapa akun bergantian._`
    )
}

handler.command = ['antiflood']
handler.help = ['antiflood on/off', 'antiflood set <jumlah> <detik>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
