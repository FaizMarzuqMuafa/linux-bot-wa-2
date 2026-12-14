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

import { getMeta, isAdminJid, memberId } from '../../lib/platform/whatsapp/client.js'
import { addWarn, resetWarn } from '../../lib/security/access-control.js'
import { gdata, save, onMessage } from '../../lib/features/group/admin-tools.js'

const normalize = (t) => String(t || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, '')
    .replace(/[\u0300-\u036f]/g, '')

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const findWord = (body, words) => {
    const t = normalize(body)
    return words.find(w => new RegExp(`(^|[^a-z0-9])${esc(w)}([^a-z0-9]|$)`).test(t))
}

onMessage('filterkata', async (sock, m, ctx = {}) => {
    const jid = m.chat || m.key?.remoteJid
    if (!jid || !jid.endsWith('@g.us') || m.key?.fromMe || ctx.isOwner) return false
    const f = gdata(jid, false)?.filterkata
    if (!f?.on || !f.words?.length) return false
    const body = m.body || m.text || ''
    if (!body) return false

    const hit = findWord(body, f.words)
    if (!hit) return false

    const sender = ctx.sender || m.sender
    const meta = await getMeta(sock, jid).catch(() => null)
    if (meta && isAdminJid(meta, sender, m.key?.participantAlt, m.key?.participantPn)) return false

    await sock.sendMessage(jid, { delete: m.key }).catch(() => null)

    if (f.action === 'warn') {
        const ids = [sender, m.key?.participantAlt, m.key?.participantPn].filter(Boolean)
        const res = addWarn(jid, ids, `kata terlarang: ${hit}`, sender)
        if (res.count >= res.limit) {
            await sock.groupParticipantsUpdate(jid, [sender], 'remove').catch(() => null)
            resetWarn(jid, ids)
            await sock.sendMessage(jid, { text: `🚫 @${memberId(sender)} dikeluarkan karena mencapai batas warn (${res.limit}) akibat kata terlarang.`, mentions: [sender] }).catch(() => null)
        } else {
            await sock.sendMessage(jid, { text: `⚠️ @${memberId(sender)} memakai kata terlarang. Warn ${res.count}/${res.limit}.`, mentions: [sender] }).catch(() => null)
        }
    }
    return true
})

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const f = (g.filterkata ||= { on: false, action: 'hapus', words: [] })
    const raw = String(text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const rest = raw.slice(sub.length).trim()

    if (sub === 'on' || sub === 'off') {
        if (sub === 'on' && !f.words.length) return reply(`Tambahkan kata dulu: ${prefix}filterkata add kata1, kata2`)
        f.on = sub === 'on'
        save()
        return reply(`Filter kata: *${sub.toUpperCase()}*`)
    }

    if (sub === 'add') {
        const words = [...new Set(rest.split(/[,\n]/).map(normalize).map(w => w.trim()).filter(w => w.length >= 2 && w.length <= 40))]
        if (!words.length) return reply(`Contoh: ${prefix}filterkata add kata1, kata2`)
        const fresh = words.filter(w => !f.words.includes(w))
        if (f.words.length + fresh.length > 100) return reply('Maksimal 100 kata per grup.')
        f.words.push(...fresh)
        save()
        return reply(`✅ ${fresh.length} kata ditambahkan. Total ${f.words.length} kata.\nStatus: *${f.on ? 'ON' : 'OFF'}*${f.on ? '' : `\nAktifkan dengan ${prefix}filterkata on`}`)
    }

    if (sub === 'del') {
        const words = rest.split(/[,\n]/).map(normalize).map(w => w.trim()).filter(Boolean)
        if (!words.length) return reply(`Contoh: ${prefix}filterkata del kata1`)
        const before = f.words.length
        f.words = f.words.filter(w => !words.includes(w))
        save()
        return reply(`🗑️ ${before - f.words.length} kata dihapus.`)
    }

    if (sub === 'aksi') {
        const act = rest.toLowerCase()
        if (!['hapus', 'warn'].includes(act)) return reply(`Pilih aksi:\n${prefix}filterkata aksi hapus (hapus pesan saja)\n${prefix}filterkata aksi warn (hapus pesan + warn, kick bila mencapai batas warn)`)
        f.action = act
        save()
        return reply(`Aksi filter diubah ke *${act}*.`)
    }

    if (sub === 'reset') {
        f.words = []
        f.on = false
        save()
        return reply('Semua kata filter dihapus dan filter dimatikan.')
    }

    if (sub === 'list') {
        return reply(f.words.length ? `*▢ KATA TERLARANG* (${f.words.length})\n${f.words.map(w => `-▢ ${w}`).join('\n')}` : 'Belum ada kata terlarang.')
    }

    return reply(
        `*▢ FILTER KATA*\nStatus : *${f.on ? 'ON' : 'OFF'}*\nAksi   : *${f.action}*\nKata   : ${f.words.length}\n\n` +
        `${prefix}filterkata on / off\n${prefix}filterkata add kata1, kata2\n${prefix}filterkata del kata\n${prefix}filterkata list\n${prefix}filterkata aksi hapus / warn\n${prefix}filterkata reset\n\n_Admin dan owner tidak terkena filter._`
    )
}

handler.command = ['filterkata']
handler.help = ['filterkata on/off', 'filterkata add <kata>', 'filterkata del <kata>', 'filterkata list', 'filterkata aksi hapus/warn']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
