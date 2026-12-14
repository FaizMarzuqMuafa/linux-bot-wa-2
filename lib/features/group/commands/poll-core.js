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

import { groupData, groupsWith, save, formatDuration, getSock } from '../group-social.js'

const bar = (pct, size = 10) => '█'.repeat(Math.round(pct / 100 * size)) + '░'.repeat(size - Math.round(pct / 100 * size))

export function render(p) {
    const votes = Object.values(p.votes)
    const total = votes.length
    const lines = p.options.map((o, i) => {
        const c = votes.filter(v => v === i).length
        const pct = total ? Math.round(c / total * 100) : 0
        return `${i + 1}. ${o}\n   ${bar(pct)} ${pct}% (${c})`
    })
    const sisa = p.closed ? '🔒 *Ditutup*' : p.until ? `⏳ Sisa ${formatDuration(p.until - Date.now())}` : '♾️ Tanpa batas waktu'
    return `╭─▣「 *POLLING* 」▣─╮\n┃ ${p.title}\n╰─────────────➤\n\n${lines.join('\n')}\n\n👥 Total suara: ${total}\n${sisa}`
}

export async function closePoll(jid, p, sock) {
    if (p.closed) return
    p.closed = true; save()
    await sock.sendMessage(jid, { text: `🏁 *Polling selesai!*\n\n${render(p)}` }).catch(() => null)
}

if (!global.__pollSweeper) {
    global.__pollSweeper = setInterval(async () => {
        const sock = getSock(); if (!sock || !global.db) return
        for (const [jid, g] of groupsWith('poll')) { const p = g.poll; if (p && !p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock) }
    }, 15000)
    global.__pollSweeper.unref?.()
}

// Ambil polling aktif grup; kalau waktunya habis, tutup dulu. Dipakai "pollhasil", "pollstop", "pilih".
export async function getPoll(jid, sock, reply, prefix) {
    const p = groupData(jid).poll
    if (!p) { await reply(`Belum ada polling. Buat dengan ${prefix}poll Judul | A | B`); return null }
    if (!p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock)
    return p
}
