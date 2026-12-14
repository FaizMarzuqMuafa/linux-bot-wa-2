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

import { getMeta, resolveTargets, botMember, isAdminJid, waError } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber } from '../../lib/core/runtime.js'
import { gdata, save, onParticipants, userOf, idsOf, partJid, isCreator, logMod } from '../../lib/features/group/admin-tools.js'
import { canManage, isBot, say } from '../../lib/features/group/group-shield.js'

const idsOfAny = (p) => (typeof p === 'string' ? [userOf(p)] : idsOf(p).map(userOf))

async function refreshAdmins(sock, jid, cfg) {
    const meta = await getMeta(sock, jid, true)
    cfg.admins = (meta.participants || []).filter(p => p.admin).map(p => idsOf(p).map(userOf))
    save()
}

onParticipants('antikudeta', async (sock, update) => {
    const jid = update?.id
    const cfg = gdata(jid, false)?.antikudeta
    if (!cfg?.on || !['promote', 'demote', 'remove'].includes(update.action)) return
    const action = update.action
    try {
        const author = update.author
        if (!author || isBot(sock, author)) return

        const authorIds = [author, update.authorPn].filter(Boolean)
        const meta = await getMeta(sock, jid, true)
        if (isCreator(meta, authorIds)) return
        if ((cfg.allow || []).some(a => authorIds.map(userOf).includes(a))) return
        for (const j of authorIds) if (await isOwnerNumber(sock, userOf(j))) return

        const authorKeys = authorIds.map(userOf)
        const victims = (update.participants || []).filter(p => !idsOfAny(p).some(i => authorKeys.includes(i) || isBot(sock, i)))
        let targets = []
        if (action === 'demote') targets = victims
        else if (action === 'remove') targets = victims.filter(p => (cfg.admins || []).some(a => a.some(i => idsOfAny(p).includes(i))))
        else if (action === 'promote' && cfg.strict) targets = victims
        if (!targets.length) return

        if (!botMember(sock, meta)?.admin) return say(sock, jid, '⚠️ Antikudeta butuh bot jadi admin untuk membatalkan perubahan.')

        const ids = targets.map(partJid).filter(Boolean)
        let ok = true
        if (action === 'demote') await sock.groupParticipantsUpdate(jid, ids, 'promote').catch(() => { ok = false })
        else if (action === 'promote') await sock.groupParticipantsUpdate(jid, ids, 'demote').catch(() => { ok = false })
        else {
            await sock.groupParticipantsUpdate(jid, ids, 'add').catch(() => { ok = false })
            await sock.groupParticipantsUpdate(jid, ids, 'promote').catch(() => {})
        }

        const punished = isAdminJid(meta, ...authorIds)
            ? await sock.groupParticipantsUpdate(jid, [author], 'demote').then(() => true).catch(() => false)
            : false

        logMod(jid, author, 'antikudeta', `${action} ${ids.map(userOf).join(', ')}`)
        const verb = action === 'demote' ? 'menurunkan admin' : action === 'remove' ? 'mengeluarkan admin' : 'menaikkan admin'
        await say(sock, jid,
            `🛡️ *ANTIKUDETA*\n@${userOf(author)} mencoba ${verb} ${ids.map(i => '@' + userOf(i)).join(' ')} tanpa izin.\n` +
            `${ok ? 'Perubahan dibatalkan.' : 'Gagal membatalkan perubahan.'}${punished ? '\nPelaku diturunkan dari admin.' : ''}\n_Izinkan admin tertentu: .antikudeta allow @user_`,
            [author, ...ids])
    } finally {
        await refreshAdmins(sock, jid, cfg).catch(() => {})
    }
})

let handler = async (m, ctx) => {
    const { sock, text, prefix, jid, reply } = ctx
    try {
        const g = gdata(jid)
        const cfg = (g.antikudeta ||= { on: false, strict: false, allow: [], admins: [] })
        const raw = String(text || '').trim()
        const [sub, val] = raw.toLowerCase().split(/\s+/)
        const meta = await getMeta(sock, jid, true)

        if (['on', 'off', 'strict', 'allow', 'unallow'].includes(sub) && !(await canManage(sock, meta, m, ctx))) {
            return reply('Hanya owner bot atau pembuat grup yang boleh mengubah antikudeta, supaya admin lain tidak bisa mematikannya.')
        }

        if (sub === 'on') {
            cfg.on = true
            await refreshAdmins(sock, jid, cfg)
            return reply(`🛡️ Antikudeta *ON*.\nAdmin yang menurunkan atau mengeluarkan admin lain akan dibatalkan dan pelakunya diturunkan.${botMember(sock, meta)?.admin ? '' : '\n⚠️ Bot belum admin, jadikan admin supaya bisa bekerja.'}`)
        }
        if (sub === 'off') { cfg.on = false; save(); return reply('Antikudeta dimatikan.') }

        if (sub === 'strict') {
            if (!['on', 'off'].includes(val)) return reply(`Pakai: ${prefix}antikudeta strict on / off\nStrict: menaikkan admin baru juga dibatalkan.`)
            cfg.strict = val === 'on'
            save()
            return reply(`Mode strict: *${val.toUpperCase()}*`)
        }

        if (sub === 'allow' || sub === 'unallow') {
            const target = resolveTargets(m, raw, meta)[0]
            if (!target) return reply(`Contoh: ${prefix}antikudeta ${sub} @user`)
            const ids = idsOf(target).map(userOf)
            cfg.allow ||= []
            if (sub === 'allow') cfg.allow.push(...ids.filter(i => !cfg.allow.includes(i)))
            else cfg.allow = cfg.allow.filter(i => !ids.includes(i))
            save()
            return reply(`${sub === 'allow' ? '✅ Boleh mengubah admin' : '🗑️ Izin dicabut'}: @${userOf(target.id)}`, { mentions: [target.id] })
        }

        return reply(
            `*▢ ANTIKUDETA*\nStatus: *${cfg.on ? 'ON' : 'OFF'}*\nStrict: *${cfg.strict ? 'ON' : 'OFF'}*\nDiizinkan: ${cfg.allow?.length ? cfg.allow.map(a => '@' + a).join(' ') : '-'}\n\n` +
            `${prefix}antikudeta on / off\n${prefix}antikudeta strict on / off\n${prefix}antikudeta allow @user\n${prefix}antikudeta unallow @user\n\n_Pembuat grup dan owner bot selalu bebas._`
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['antikudeta']
handler.help = ['antikudeta on/off', 'antikudeta strict on/off', 'antikudeta allow @user']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
