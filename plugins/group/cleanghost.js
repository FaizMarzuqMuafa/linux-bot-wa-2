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

import { getMeta, getActivity, memberId, botMember, waError } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber, sleep } from '../../lib/core/runtime.js'

const DAY = 864e5
const MAX_KICK = 100

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    try {
        const tokens = String(text || '').split(/\s+/).filter(Boolean)
        const days = Math.min(Math.max(parseInt(tokens.find(t => /^\d+$/.test(t))) || 7, 1), 365)
        const confirm = tokens.some(t => /^(ya|yes|y)$/i.test(t))

        const { since, seen } = getActivity(jid)
        const trackedDays = (Date.now() - since) / DAY
        if (trackedDays < days) {
            return reply(`Bot baru memantau aktivitas selama ${trackedDays.toFixed(1)} hari, belum cukup untuk menilai ${days} hari.\nCoba angka hari yang lebih kecil.`)
        }

        const meta = await getMeta(sock, jid, true)
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
        const ghosts = []
        for (const p of meta.participants) {
            if (p.admin) continue
            const keys = [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(memberId)
            if (keys.some(k => me.includes(k))) continue
            if (keys.some(k => seen[k])) continue
            let owner = false
            for (const k of keys) if (await isOwnerNumber(sock, k)) { owner = true; break }
            if (!owner) ghosts.push(p)
        }

        if (!ghosts.length) return reply(`Tidak ada member hantu. Semua member pernah chat sejak bot memantau (${trackedDays.toFixed(1)} hari).`)

        const targets = ghosts.slice(0, MAX_KICK)
        if (!confirm) {
            const shown = targets.slice(0, 50)
            return reply(
                `👻 *MEMBER HANTU* (${ghosts.length})\nBelum pernah chat selama bot memantau (${trackedDays.toFixed(1)} hari).\n${shown.map(p => `-▢ @${memberId(p.id)}`).join('\n')}` +
                (ghosts.length > shown.length ? `\n...dan ${ghosts.length - shown.length} lainnya` : '') +
                `\n\n_Admin tidak dihitung._\nKeluarkan: *${prefix}cleanghost ${days} ya* (maks ${MAX_KICK} sekali jalan)`,
                { mentions: shown.map(p => p.id) }
            )
        }

        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        await reply(`Mengeluarkan ${targets.length} member hantu...`)
        let ok = 0
        for (let i = 0; i < targets.length; i += 5) {
            const ids = targets.slice(i, i + 5).map(p => p.id)
            const res = await sock.groupParticipantsUpdate(jid, ids, 'remove')
            ok += (res || []).filter(r => String(r.status) === '200').length
            if (i + 5 < targets.length) await sleep(2000)
        }
        return reply(`✅ Selesai. ${ok} dari ${targets.length} member dikeluarkan.`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['cleanghost']
handler.help = ['cleanghost [hari]', 'cleanghost [hari] ya']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
