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

import { gdata, save, onParticipants, onMessage, idsOf, userOf, partJid } from '../../lib/features/group/admin-tools.js'
import { isExempt, punish, senderIds } from '../../lib/features/group/group-shield.js'

const KINDS = ['link', 'media', 'sticker', 'kontak']
const LINK_RE = /(https?:\/\/|www\.)\S+|chat\.whatsapp\.com\/\S+/i
const MEDIA = new Set(['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'documentWithCaptionMessage'])
const CONTACT = new Set(['contactMessage', 'contactsArrayMessage', 'locationMessage', 'liveLocationMessage', 'pollCreationMessage', 'pollCreationMessageV2', 'pollCreationMessageV3'])

const kindOf = (m) => {
    if (m.mtype === 'stickerMessage') return 'sticker'
    if (MEDIA.has(m.mtype)) return 'media'
    if (CONTACT.has(m.mtype)) return 'kontak'
    if (LINK_RE.test(m.body || '')) return 'link'
    return null
}

onParticipants('newbie', async (sock, update) => {
    if (update?.action !== 'add') return
    const cfg = gdata(update.id, false)?.newbie
    if (!cfg?.on) return
    const joined = (cfg.joined ||= {})
    const now = Date.now()
    for (const p of update.participants || []) {
        const keys = typeof p === 'string' ? [userOf(p)] : idsOf(p).map(userOf)
        for (const k of keys) joined[k] = now
    }
    const limit = (Number(cfg.hours) || 24) * 3600e3
    for (const k of Object.keys(joined)) if (now - joined[k] > limit) delete joined[k]
    save()
})

onMessage('newbie', async (sock, m, ctx = {}) => {
    const jid = m.chat || m.key?.remoteJid
    if (!jid?.endsWith('@g.us') || m.key?.fromMe) return false
    const cfg = gdata(jid, false)?.newbie
    if (!cfg?.on || !cfg.joined) return false
    const kind = kindOf(m)
    if (!kind || !(cfg.block || KINDS).includes(kind)) return false

    const limit = (Number(cfg.hours) || 24) * 3600e3
    const ts = Math.max(0, ...senderIds(m, ctx.sender).map(j => cfg.joined[userOf(j)] || 0))
    if (!ts || Date.now() - ts > limit) return false
    if (await isExempt(sock, jid, m, ctx)) return false

    const left = Math.ceil((limit - (Date.now() - ts)) / 3600e3)
    const label = { link: 'link', media: 'foto/video/audio/dokumen', sticker: 'stiker', kontak: 'kontak/lokasi/polling' }[kind]
    await punish(sock, m, jid, `member baru belum boleh mengirim ${label}. Coba lagi sekitar ${left} jam lagi.`, {}, ctx.sender)
    return true
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.newbie ||= { on: false, hours: 24, block: [...KINDS], joined: {} })
    cfg.block ||= [...KINDS]
    const parts = String(text || '').trim().toLowerCase().split(/\s+/)
    const sub = parts[0]

    if (sub === 'on' || sub === 'off') {
        cfg.on = sub === 'on'
        cfg.joined ||= {}
        save()
        return reply(`Mode member baru: *${sub.toUpperCase()}*${cfg.on ? `\nMember yang baru masuk dibatasi ${cfg.hours} jam.` : ''}`)
    }
    if (sub === 'jam') {
        const n = parseInt(parts[1])
        if (!(n >= 1 && n <= 168)) return reply(`Contoh: ${prefix}newbie jam 24 (1-168 jam)`)
        cfg.hours = n
        save()
        return reply(`Masa pembatasan member baru: *${n} jam*.`)
    }
    if (sub === 'blok') {
        const kinds = [...new Set(parts.slice(1).map(k => (k === 'stiker' ? 'sticker' : k)).filter(k => KINDS.includes(k)))]
        if (!kinds.length) return reply(`Pilih jenis: link, media, stiker, kontak\nContoh: ${prefix}newbie blok link media`)
        cfg.block = kinds
        save()
        return reply(`Yang diblok untuk member baru: *${kinds.join(', ')}*`)
    }
    const active = Object.keys(cfg.joined || {}).filter(k => Date.now() - cfg.joined[k] < (cfg.hours || 24) * 3600e3).length
    return reply(
        `*▢ MEMBER BARU*\nStatus : *${cfg.on ? 'ON' : 'OFF'}*\nDurasi : ${cfg.hours} jam\nDiblok : ${cfg.block.join(', ')}\nSedang dibatasi: ${active} akun\n\n` +
        `${prefix}newbie on / off\n${prefix}newbie jam <1-168>\n${prefix}newbie blok link media stiker kontak\n\n_Admin dan owner tidak terkena batasan. Chat teks biasa tetap boleh._`
    )
}

handler.command = ['newbie']
handler.help = ['newbie on/off', 'newbie jam <jam>', 'newbie blok <jenis>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
