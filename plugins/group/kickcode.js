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

import { getMeta, memberId, botMember, isAdminJid, waError } from '../../lib/platform/whatsapp/client.js'
import { isOwnerNumber, sleep } from '../../lib/core/runtime.js'
import { gdata, save, onParticipants, userOf, logMod } from '../../lib/features/group/admin-tools.js'

const MAX_KICK = 100

const numberOf = (x) => {
    const list = typeof x === 'string' ? [x] : [x?.phoneNumber, x?.jid, x?.id]
    const hit = list.filter(Boolean).find(j => String(j).endsWith('@s.whatsapp.net'))
    return hit ? userOf(hit) : null
}

const hasCode = (number, codes) => !!number && codes.some(c => number.startsWith(c))

onParticipants('kickcode', async (sock, update) => {
    if (update?.action !== 'add') return
    const auto = gdata(update.id, false)?.kickcode?.auto
    if (!Array.isArray(auto) || !auto.length) return

    const hit = (update.participants || []).filter(p => hasCode(numberOf(p), auto))
    if (!hit.length) return

    if (update.author) {
        const meta = await sock.groupMetadata(update.id).catch(() => null)
        if (meta && isAdminJid(meta, update.author)) return
    }

    const jids = hit.map(p => (typeof p === 'string' ? p : (p.id || p.phoneNumber)))
    await sock.groupParticipantsUpdate(update.id, jids, 'remove').catch(() => null)
    await sock.sendMessage(update.id, {
        text: `🚫 ${jids.map(j => `@${userOf(j)}`).join(' ')} dikeluarkan otomatis (kode negara diblokir: ${auto.join(', ')}).`,
        mentions: jids
    }).catch(() => null)
    logMod(update.id, '', 'kickcode-auto', jids.map(userOf).join(', '))
})

let handler = async (m, { sock, text, prefix, jid, reply }) => {
    try {
        const g = gdata(jid)
        const tokens = String(text || '').split(/\s+/).filter(Boolean)

        if ((tokens[0] || '').toLowerCase() === 'auto') {
            const arg = (tokens[1] || '').toLowerCase()
            if (arg === 'off') {
                if (g.kickcode) delete g.kickcode.auto
                save()
                return reply('Blokir otomatis kode negara dimatikan.')
            }
            const codes = [...new Set(tokens.slice(1).filter(t => /^\d{1,4}$/.test(t)))]
            if (!codes.length) {
                const cur = g.kickcode?.auto
                return reply(cur?.length ? `Blokir otomatis aktif untuk kode: *${cur.join(', ')}*\n\nMatikan: ${prefix}kickcode auto off` : `Blokir otomatis belum aktif.\nContoh: ${prefix}kickcode auto 1 44 91`)
            }
            g.kickcode = { ...(g.kickcode || {}), auto: codes }
            save()
            return reply(`✅ Member baru dengan nomor berkode *${codes.join(', ')}* akan dikeluarkan otomatis.\n_Member yang ditambahkan admin tidak dikeluarkan._`)
        }

        const codes = [...new Set(tokens.filter(t => /^\d{1,4}$/.test(t)))]
        const confirm = tokens.some(t => /^(ya|yes|y)$/i.test(t))
        if (!codes.length) {
            return reply(`*▢ KICK KODE NEGARA*\n${prefix}kickcode 1 44  (cek jumlah)\n${prefix}kickcode 1 44 ya  (keluarkan)\n${prefix}kickcode auto 1 44  (blokir otomatis member baru)\n${prefix}kickcode auto off`)
        }

        const meta = await getMeta(sock, jid, true)
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
        const targets = []
        let unknown = 0
        for (const p of meta.participants) {
            if (p.admin) continue
            const keys = [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(memberId)
            if (keys.some(k => me.includes(k))) continue
            const number = numberOf(p)
            if (!number) { unknown++; continue }
            if (!hasCode(number, codes)) continue
            if (await isOwnerNumber(sock, number)) continue
            targets.push(p)
        }

        if (!targets.length) return reply(`Tidak ada member berkode ${codes.join(', ')}.${unknown ? `\n(${unknown} member nomornya tersembunyi sehingga tidak bisa dicek)` : ''}`)

        if (!botMember(sock, meta)?.admin) return reply('Jadikan bot admin dulu supaya perintah ini bisa dipakai.')

        const batch = targets.slice(0, MAX_KICK)
        if (!confirm) {
            const shown = batch.slice(0, 40)
            return reply(
                `⚠️ *${batch.length} member* berkode ${codes.join(', ')} akan dikeluarkan` +
                (targets.length > MAX_KICK ? ` (dari ${targets.length}, maks ${MAX_KICK} sekali jalan)` : '') +
                `:\n${shown.map(p => `-▢ @${memberId(p.id)}`).join('\n')}` +
                (batch.length > shown.length ? `\n...dan ${batch.length - shown.length} lainnya` : '') +
                `\n\nKetik *${prefix}kickcode ${codes.join(' ')} ya* untuk melanjutkan.`,
                { mentions: shown.map(p => p.id) }
            )
        }

        await reply(`Mengeluarkan ${batch.length} member...`)
        let ok = 0
        for (let i = 0; i < batch.length; i += 5) {
            const ids = batch.slice(i, i + 5).map(p => p.id)
            const res = await sock.groupParticipantsUpdate(jid, ids, 'remove')
            ok += (res || []).filter(r => String(r.status) === '200').length
            if (i + 5 < batch.length) await sleep(2000)
        }
        return reply(`✅ Selesai. ${ok} dari ${batch.length} member dikeluarkan.`)
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['kickcode']
handler.help = ['kickcode <kode> [ya]', 'kickcode auto <kode>', 'kickcode auto off']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
