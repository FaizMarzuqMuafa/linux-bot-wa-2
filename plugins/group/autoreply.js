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

import { runGuardFeature } from '../../lib/features/group/commands/guard-engine.js'

let handler = (m, ctx) => runGuardFeature('autoreply', m, ctx, async ({ sub, value, cfg, set, reply, p }) => {
        const rules = { ...(cfg.rules || {}) }
        if (sub === 'add') {
            const [trigger, ...answer] = value.split('|')
            const key = (trigger || '').trim().toLowerCase()
            const body = answer.join('|').trim()
            if (!key || !body) { await reply(`Format: ${p}autoreply add <pemicu> | <balasan>\nContoh: ${p}autoreply add p | Assalamualaikum`); return true }
            rules[key] = body
            set({ rules })
            await reply(`Aturan ditambahkan.\n*${key}* → ${body}`)
            return true
        }
        if (sub === 'del') {
            const key = value.toLowerCase()
            if (!(key in rules)) { await reply(`Pemicu *${key || '-'}* tidak ada.`); return true }
            delete rules[key]
            set({ rules })
            await reply(`Aturan *${key}* dihapus.`)
            return true
        }
        if (sub === 'list') {
            const entries = Object.entries(rules)
            if (!entries.length) { await reply('Belum ada aturan autoreply.'); return true }
            await reply(`*▢ AUTOREPLY* (${entries.length})\n${entries.map(([k, v]) => `-▢ ${k} → ${v}`).join('\n')}`)
            return true
        }
    })

handler.command = ['autoreply']
handler.hide = ['autoreply']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
