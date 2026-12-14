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

import { getActivity, memberId } from '../../../platform/whatsapp/client.js'
import { isOwnerNumber } from '../../../core/runtime.js'

const DAY = 864e5
const idsOf = (p) => [p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean)

// Dipakai bersama oleh "listinaktif" dan "kickinaktif".
export async function findQuiet(sock, meta, jid, days) {
    const { since, seen } = getActivity(jid)
    const trackedDays = (Date.now() - since) / DAY
    if (trackedDays < days) return { error: `Bot baru memantau aktivitas selama ${trackedDays.toFixed(1)} hari, belum cukup untuk menilai ${days} hari.\nCoba angka hari yang lebih kecil.` }

    const limit = Date.now() - days * DAY
    const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(memberId)
    const quiet = []
    for (const p of meta.participants) {
        if (p.admin) continue
        const keys = idsOf(p).map(memberId)
        if (keys.some(k => me.includes(k))) continue
        if (Math.max(0, ...keys.map(k => seen[k] || 0)) >= limit) continue
        let owner = false
        for (const k of keys) if (await isOwnerNumber(sock, k)) { owner = true; break }
        if (!owner) quiet.push(p)
    }
    return { quiet }
}

// Ambil jumlah hari dari argumen (bawaan 7, maks 365).
export const parseDays = (tokens) => Math.min(Math.max(parseInt(tokens.find(t => /^\d+$/.test(t))) || 7, 1), 365)
