/**
 * Kaguya MD V10 — QUOTES GRUP
 * Simpan pesan lucu / bijak member jadi kutipan grup, lalu panggil acak.
 * Perintah: addquote, quote, listquote, delquote
 */

import { gdata, save, userOf } from '../../lib/features/group/admin-tools.js'

const MAX = 100
const MAX_LEN = 500

let handler = async (m, { text, prefix, command, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const g = gdata(jid)
    const list = (g.quotes ||= [])
    const raw = String(text || '').trim()

    const fmt = (q, i) => `❝ ${q.text} ❞\n— @${userOf(q.author)}${i != null ? `  _(#${i + 1})_` : ''}`

    if (command === 'addquote') {
        const body = String(m.quoted?.text || raw).trim()
        if (!body) return reply(`Balas pesan yang mau disimpan dengan ${p}addquote\natau ketik: ${p}addquote <teks>`)
        if (body.length > MAX_LEN) return reply(`Terlalu panjang (maks ${MAX_LEN} karakter).`)
        if (list.length >= MAX) return reply(`Kutipan grup penuh (${MAX}). Admin bisa hapus dengan ${p}delquote <no>.`)
        if (list.some(q => q.text === body)) return reply('Kutipan itu sudah tersimpan.')
        const author = m.quoted?.sender || m.sender
        list.push({ text: body, author, by: m.sender, t: Date.now() })
        save()
        return reply(`✅ Kutipan #${list.length} disimpan.\n\n${fmt(list[list.length - 1])}`, { mentions: [author] })
    }

    if (command === 'delquote') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        const n = parseInt(raw)
        if (!n || n < 1 || n > list.length) return reply(`Contoh: ${p}delquote 3  (lihat nomor di ${p}listquote)`)
        const [gone] = list.splice(n - 1, 1)
        save()
        return reply(`🗑️ Kutipan #${n} dihapus:\n"${gone.text.slice(0, 80)}"`)
    }

    if (command === 'listquote') {
        if (!list.length) return reply(`Belum ada kutipan.\nSimpan dengan membalas pesan lalu ${p}addquote`)
        const page = Math.max(1, parseInt(raw) || 1)
        const per = 8
        const pages = Math.ceil(list.length / per)
        if (page > pages) return reply(`Halaman maksimal ${pages}.`)
        const rows = list.slice((page - 1) * per, page * per)
        const lines = rows.map((q, i) => `${(page - 1) * per + i + 1}. ${q.text.replace(/\s+/g, ' ').slice(0, 60)}${q.text.length > 60 ? '…' : ''} — @${userOf(q.author)}`)
        return reply(`*📜 KUTIPAN GRUP* (${list.length})\n\n${lines.join('\n')}\n\nHalaman ${page}/${pages} • ${p}quote <no> untuk lihat penuh`, { mentions: rows.map(q => q.author) })
    }

    // .quote
    if (!list.length) return reply(`Belum ada kutipan.\nSimpan dengan membalas pesan lalu ${p}addquote`)
    const n = parseInt(raw)
    const idx = n >= 1 && n <= list.length ? n - 1 : Math.floor(Math.random() * list.length)
    const q = list[idx]
    return reply(fmt(q, idx), { mentions: [q.author] })
}

handler.command = ['quote', 'addquote', 'listquote', 'delquote']
handler.help = ['quote [no]', 'addquote', 'listquote', 'delquote <no>']
handler.tags = ['group']
handler.group = true

export default handler
