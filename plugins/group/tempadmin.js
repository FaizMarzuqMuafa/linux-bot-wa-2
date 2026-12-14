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

import { getMeta, memberId, botMember, resolveTargets, waError } from '../../lib/platform/whatsapp/client.js'
import { gdata, save, onTick, parseDuration, fmtDur, userOf, logMod } from '../../lib/features/group/admin-tools.js'

onTick('tempadmin', async () => {
    const sock = global.sock
    if (!sock?.user || !global.db?.groups) return
    const now = Date.now()
    for (const [jid, g] of Object.entries(global.db.groups)) {
        const list = g?.tempadmin
        if (!Array.isArray(list) || !list.length) continue
        for (const t of [...list]) {
            if (t.at > now) continue
            try {
                await sock.groupParticipantsUpdate(jid, [t.id], 'demote')
                await sock.sendMessage(jid, { text: `⏰ Masa admin sementara @${userOf(t.id)} sudah habis, dia diturunkan dari admin.`, mentions: [t.id] }).catch(() => null)
                logMod(jid, '', 'tempadmin-selesai', userOf(t.id))
                list.splice(list.indexOf(t), 1)
            } catch {
                t.tries = (t.tries || 0) + 1
                if (t.tries >= 5) list.splice(list.indexOf(t), 1)
            }
            save()
        }
    }
})

let handler = async (m, { sock, text, prefix, jid, sender, reply }) => {
    try {
        const g = gdata(jid)
        const list = (g.tempadmin ||= [])
        const raw = String(text || '').trim()
        const sub = (raw.split(/\s+/)[0] || '').toLowerCase()

        if (sub === 'list') {
            if (!list.length) return reply('Tidak ada admin sementara.')
            return reply(
                `*▢ ADMIN SEMENTARA*\n${list.map(t => `-▢ @${userOf(t.id)} selesai dalam ${fmtDur(Math.max(t.at - Date.now(), 60000))}`).join('\n')}`,
                { mentions: list.map(t => t.id) }
            )
        }

        const meta = await getMeta(sock, jid, true)
        const targets = resolveTargets(m, raw, meta)

        if (sub === 'cancel' || sub === 'batal') {
            const target = targets[0]
            if (!target) return reply(`Contoh: ${prefix}tempadmin cancel @user`)
            const idx = list.findIndex(t => memberId(t.id) === memberId(target.id))
            if (idx === -1) return reply('Member itu tidak punya jadwal admin sementara.')
            list.splice(idx, 1)
            save()
            return reply(`Jadwal admin sementara @${memberId(target.id)} dibatalkan. Dia tetap admin, turunkan manual dengan ${prefix}demote bila perlu.`, { mentions: [target.id] })
        }

        const dur = raw.split(/\s+/).find(t => /^\d+[smhd]$/i.test(t))
        const ms = parseDuration(dur || '')
        if (!targets.length || !ms) return reply(`Contoh:\n${prefix}tempadmin @user 1h\n${prefix}tempadmin 628123456789 1d\n\nSatuan: m menit, h jam, d hari (maks 30 hari, min 1 menit)\n${prefix}tempadmin list\n${prefix}tempadmin cancel @user`)
        if (ms < 60000) return reply('Durasi minimal 1 menit.')
        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        const target = targets[0]
        if (target.admin) return reply('Member itu sudah admin.')

        await sock.groupParticipantsUpdate(jid, [target.id], 'promote')
        const at = Date.now() + ms
        const old = list.findIndex(t => memberId(t.id) === memberId(target.id))
        if (old !== -1) list.splice(old, 1)
        list.push({ id: target.id, at, by: sender, tries: 0 })
        save()
        return reply(`✅ @${memberId(target.id)} jadi admin sementara selama *${fmtDur(ms)}*, lalu otomatis diturunkan.`, { mentions: [target.id] })
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['tempadmin']
handler.help = ['tempadmin @user <durasi>', 'tempadmin list', 'tempadmin cancel @user']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
