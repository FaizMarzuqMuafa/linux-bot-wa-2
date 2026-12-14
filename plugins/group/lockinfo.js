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

import fs from 'fs'
import path from 'path'
import { getMeta, resolveTargets, botMember, waError } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber } from '../../lib/core/runtime.js'
import { addWarn } from '../../lib/security/access-control.js'
import { gdata, save, onStub, userOf, idsOf, isCreator, logMod } from '../../lib/features/group/admin-tools.js'
import { canManage, isBot, say } from '../../lib/features/group/group-shield.js'

const DIR = path.join(process.cwd(), 'data', 'lockinfo')
const iconFile = (jid) => path.join(DIR, `${userOf(jid)}.jpg`)

async function takeSnapshot(sock, jid, cfg) {
    const meta = await getMeta(sock, jid, true)
    cfg.name = meta.subject || ''
    cfg.desc = meta.desc || ''
    try {
        const url = await sock.profilePictureUrl(jid, 'image')
        const res = await fetch(url)
        const buf = Buffer.from(await res.arrayBuffer())
        fs.mkdirSync(DIR, { recursive: true })
        fs.writeFileSync(iconFile(jid), buf)
        cfg.icon = true
    } catch {
        cfg.icon = false
    }
    save()
}

onStub('lockinfo', async (sock, raw) => {
    const type = Number(raw.messageStubType)
    if (![21, 22, 24].includes(type)) return
    const jid = raw.key?.remoteJid
    const cfg = gdata(jid, false)?.lockinfo
    if (!cfg?.on) return

    const author = raw.participant || raw.key?.participant
    const ids = [author, raw.key?.participantAlt, raw.key?.participantPn].filter(Boolean)
    if (!ids.length || ids.some(j => isBot(sock, j))) return

    const meta = await getMeta(sock, jid, true).catch(() => null)
    if (!meta) return

    let allowed = isCreator(meta, ids) || (cfg.allow || []).some(a => ids.map(userOf).includes(a))
    if (!allowed) for (const j of ids) if (await isOwnerNumber(sock, userOf(j))) { allowed = true; break }
    if (allowed) return takeSnapshot(sock, jid, cfg)

    const me = botMember(sock, meta)
    const label = type === 21 ? 'nama grup' : type === 22 ? 'foto grup' : 'deskripsi grup'
    try {
        if (type === 21) await sock.groupUpdateSubject(jid, cfg.name)
        else if (type === 24) await sock.groupUpdateDescription(jid, cfg.desc || '')
        else if (cfg.icon && fs.existsSync(iconFile(jid))) await sock.updateProfilePicture(jid, fs.readFileSync(iconFile(jid)))
        else return say(sock, jid, `🔒 @${userOf(author)} mengubah foto grup, tapi foto lamanya belum tersimpan. Jalankan .lockinfo refresh.`, [author])
    } catch (e) {
        return say(sock, jid, `🔒 @${userOf(author)} mengubah ${label}, tapi bot gagal mengembalikannya${me?.admin ? '' : ' (bot belum admin)'}.`, [author])
    }
    const res = addWarn(jid, ids, `mengubah ${label} tanpa izin`, author)
    logMod(jid, author, 'lockinfo', `dikembalikan: ${label}`)
    await say(sock, jid, `🔒 *LOCKINFO*\n@${userOf(author)} tidak boleh mengubah ${label}. Perubahan dikembalikan.\nWarn ${res.count}/${res.limit}.\n_Izinkan orang tertentu: .lockinfo allow @user_`, [author])
})

let handler = async (m, ctx) => {
    const { sock, text, prefix, jid, reply } = ctx
    try {
        const g = gdata(jid)
        const cfg = (g.lockinfo ||= { on: false, allow: [] })
        const raw = String(text || '').trim()
        const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
        const meta = await getMeta(sock, jid, true)

        if (sub === 'on' || sub === 'refresh') {
            await takeSnapshot(sock, jid, cfg)
            if (sub === 'on') { cfg.on = true; save() }
            return reply(
                `🔒 Lockinfo ${sub === 'on' ? '*ON*' : 'diperbarui'}.\nNama     : ${cfg.name}\nDeskripsi: ${cfg.desc ? 'tersimpan' : '(kosong)'}\nFoto     : ${cfg.icon ? 'tersimpan' : 'tidak ada / gagal diambil'}\n\n` +
                `Siapa pun selain owner bot, pembuat grup, dan yang diizinkan akan di-warn dan perubahannya dikembalikan.${botMember(sock, meta)?.admin ? '' : '\n⚠️ Bot belum admin, jadi tidak bisa mengembalikan perubahan.'}`
            )
        }

        if (!(await canManage(sock, meta, m, ctx)) && ['off', 'allow', 'unallow'].includes(sub)) {
            return reply('Hanya owner bot atau pembuat grup yang boleh mengubah bagian ini.')
        }

        if (sub === 'off') {
            cfg.on = false
            save()
            return reply('🔓 Lockinfo dimatikan.')
        }

        if (sub === 'allow' || sub === 'unallow') {
            const target = resolveTargets(m, raw, meta)[0]
            if (!target) return reply(`Contoh: ${prefix}lockinfo ${sub} @user`)
            const ids = idsOf(target).map(userOf)
            cfg.allow ||= []
            if (sub === 'allow') cfg.allow.push(...ids.filter(i => !cfg.allow.includes(i)))
            else cfg.allow = cfg.allow.filter(i => !ids.includes(i))
            save()
            return reply(`${sub === 'allow' ? '✅ Diizinkan' : '🗑️ Izin dicabut'}: @${userOf(target.id)}`, { mentions: [target.id] })
        }

        return reply(
            `*▢ LOCKINFO*\nStatus: *${cfg.on ? 'ON' : 'OFF'}*\nDiizinkan: ${cfg.allow?.length ? cfg.allow.map(a => '@' + a).join(' ') : '-'}\n\n` +
            `${prefix}lockinfo on / refresh\n${prefix}lockinfo off (owner/pembuat grup)\n${prefix}lockinfo allow @user\n${prefix}lockinfo unallow @user`
        )
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['lockinfo']
handler.help = ['lockinfo on/off', 'lockinfo refresh', 'lockinfo allow @user']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
