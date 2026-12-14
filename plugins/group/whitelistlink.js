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

import { gdata, save } from '../../lib/features/group/admin-tools.js'

const HOST_RE = /(?:https?:\/\/|www\.)([^\s\/?#:]+)|\b(chat\.whatsapp\.com|whatsapp\.com)\//gi

global.xLinkAllowed = (g, body) => {
    const list = g?.whitelistlink?.domains
    if (!Array.isArray(list) || !list.length) return false
    const re = new RegExp(HOST_RE.source, 'gi')
    const hosts = []
    let hit
    while ((hit = re.exec(String(body)))) hosts.push(String(hit[1] || hit[2]).toLowerCase().replace(/^www\./, '').replace(/[.,;)]+$/, ''))
    if (!hosts.length) return false
    return hosts.every(h => list.some(d => h === d || h.endsWith('.' + d)))
}

const clean = (d) => String(d || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[\/?#]/)[0]

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const cfg = (g.whitelistlink ||= { domains: [] })
    const raw = String(text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const items = raw.split(/[\s,]+/).slice(1).map(clean).filter(d => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d))

    if (sub === 'add') {
        if (!items.length) return reply(`Contoh: ${prefix}whitelistlink add youtube.com tiktok.com`)
        const fresh = items.filter(d => !cfg.domains.includes(d))
        if (cfg.domains.length + fresh.length > 50) return reply('Maksimal 50 domain per grup.')
        cfg.domains.push(...fresh)
        save()
        return reply(`✅ ${fresh.length} domain ditambahkan. Total ${cfg.domains.length}.${g.antilink?.on ? '' : `\nAktifkan antilink dulu (${prefix}antilink on all) supaya whitelist berguna.`}`)
    }
    if (sub === 'del') {
        const before = cfg.domains.length
        cfg.domains = cfg.domains.filter(d => !items.includes(d))
        save()
        return reply(`🗑️ ${before - cfg.domains.length} domain dihapus.`)
    }
    if (sub === 'clear') {
        cfg.domains = []
        save()
        return reply('Whitelist dikosongkan.')
    }
    if (sub === 'list') {
        return reply(cfg.domains.length ? `*▢ DOMAIN DIIZINKAN* (${cfg.domains.length})\n${cfg.domains.map(d => `-▢ ${d}`).join('\n')}` : 'Whitelist masih kosong.')
    }
    return reply(
        `*▢ WHITELIST LINK*\nDomain diizinkan: ${cfg.domains.length}\n\n${prefix}whitelistlink add <domain>\n${prefix}whitelistlink del <domain>\n${prefix}whitelistlink list\n${prefix}whitelistlink clear\n\n` +
        `_Link ke domain ini lolos dari antilink. Pesan yang berisi satu saja link di luar daftar tetap dihapus. Subdomain ikut diizinkan. Link berbahaya tetap ditangani antiphishing._`
    )
}

handler.command = ['whitelistlink']
handler.help = ['whitelistlink add <domain>', 'whitelistlink del <domain>', 'whitelistlink list']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
