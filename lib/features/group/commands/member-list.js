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

import { getMeta, resolveTargets, botIsAdmin } from '../../../platform/whatsapp/client.js'
import { memberIds } from '../../../security/access-control.js'
import { addEntry, delEntry, listEntries } from '../group-guard.js'

const num = (j) => String(j || '').split('@')[0].split(':')[0]

// Dipakai bersama oleh command "trusted" dan "blmember" (beda cuma daftar tujuannya).
export async function runMemberList(command, m, ctx) {
    const { sock, text = '', jid, prefix, reply, example } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()

    const field = command === 'trusted' ? 'trusted' : 'blacklist'
    const title = command === 'trusted' ? 'TRUSTED' : 'BLACKLIST'
    if (sub === 'list') {
        const rows = listEntries(jid, field)
        if (!rows.length) return reply(`${title} kosong.`)
        return reply(`*▢ ${title}* (${rows.length})\n${rows.map(e => `-▢ @${num(e.jid || e.ids[0])}${e.reason ? ` (${e.reason})` : ''}`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
    }
    if (!['add', 'del'].includes(sub)) {
        return reply(command === 'trusted'
            ? `⭐ *TRUSTED*\nMember tepercaya dikecualikan dari semua penjaga (antilink, antispam, dst).\n\n${p}trusted add @user\n${p}trusted del @user\n${p}trusted list`
            : `🚫 *BLACKLIST MEMBER*\nMember di daftar ini otomatis dikeluarkan saat masuk grup.\n\n${p}blmember add @user [alasan]\n${p}blmember del @user\n${p}blmember list`)
    }
    const meta = await getMeta(sock, jid, true)
    const found = resolveTargets(m, value, meta)
    const nums = (value.match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62'))
    if (!found.length && !nums.length) return example(`${sub} @user  (atau reply pesannya)`)

    const reason = value.replace(/@\d+/g, '').replace(/\d{8,15}/g, '').trim().slice(0, 60)
    const lines = [], mentions = []
    const targets = found.map(t => ({ ids: memberIds(t), jid: t.id, admin: !!t.admin }))
    for (const n of nums) if (!targets.some(t => t.ids.includes(n))) targets.push({ ids: [n], jid: `${n}@s.whatsapp.net`, admin: false })

    for (const t of targets) {
        mentions.push(t.jid)
        const tag = `@${num(t.jid)}`
        if (sub === 'del') {
            lines.push(`-▢ ${tag} ${delEntry(jid, field, t.ids) ? 'dihapus dari daftar' : 'tidak ada di daftar'}`)
            continue
        }
        if (field === 'blacklist' && t.admin) { lines.push(`-▢ ${tag} (admin) dilewati`); continue }
        addEntry(jid, field, t.ids, t.jid, reason ? { reason } : {})
        let extra = ''
        if (field === 'blacklist' && found.some(f => f.id === t.jid)) {
            if (botIsAdmin(sock, meta)) {
                const ok = await sock.groupParticipantsUpdate(jid, [t.jid], 'remove').then(() => true).catch(() => false)
                extra = ok ? ' dan dikeluarkan' : ' (gagal dikeluarkan)'
            } else extra = ' (bot belum admin, tidak bisa mengeluarkan)'
        }
        lines.push(`-▢ ${tag} ditambahkan${extra}`)
    }
    return reply(lines.join('\n'), { mentions })
}
