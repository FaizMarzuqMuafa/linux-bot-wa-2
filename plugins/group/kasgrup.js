/**
 * Kaguya MD V10 — KAS GRUP
 * Catatan kas: pemasukan, pengeluaran, saldo, iuran per periode, dan daftar yang belum bayar.
 */

import { gdata, save, userOf, idsOf } from '../../lib/features/group/admin-tools.js'
import { getMeta } from '../../lib/platform/whatsapp/client.js'
import { pickTargetJid } from '../../lib/security/access-control.js'

const rp = (n) => `Rp${Math.round(n).toLocaleString('id-ID')}`
const MAX_LOG = 300

const parseAmt = (s = '') => {
    const hit = String(s).toLowerCase().replace(/^rp\.?/, '').replace(/\./g, '').match(/^(\d+(?:,\d+)?)(k|rb|ribu|jt|juta)?$/)
    if (!hit) return null
    const mult = { k: 1e3, rb: 1e3, ribu: 1e3, jt: 1e6, juta: 1e6 }[hit[2]] || 1
    const v = Math.round(parseFloat(hit[1].replace(',', '.')) * mult)
    return v > 0 && v <= 1e12 ? v : null
}

const dt = (t) => new Date(t).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short' })

let handler = async (m, { sock, text, prefix, jid, reply, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const g = gdata(jid)
    const kas = (g.kas ||= { saldo: 0, log: [], iuran: 0, paid: {}, period: 'Periode 1' })
    kas.log ||= []; kas.paid ||= {}
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()
    const admin = isAdmin || isOwner
    const needAdmin = () => reply(global.mess.admin)

    const push = (type, amt, note) => {
        kas.log.push({ t: Date.now(), type, amt, note: String(note || '').slice(0, 80), by: userOf(m.sender) })
        if (kas.log.length > MAX_LOG) kas.log.splice(0, kas.log.length - MAX_LOG)
        kas.saldo += type === 'in' ? amt : -amt
        save()
    }

    if (['masuk', 'in', 'tambah'].includes(sub)) {
        if (!admin) return needAdmin()
        const amt = parseAmt(args[1])
        if (!amt) return reply(`Contoh: ${p}kas masuk 50k iuran bulan ini`)
        push('in', amt, args.slice(2).join(' ') || 'pemasukan')
        return reply(`✅ Pemasukan ${rp(amt)} dicatat.\n💰 Saldo: *${rp(kas.saldo)}*`)
    }

    if (['keluar', 'out', 'kurang'].includes(sub)) {
        if (!admin) return needAdmin()
        const amt = parseAmt(args[1])
        if (!amt) return reply(`Contoh: ${p}kas keluar 20k beli spidol`)
        if (amt > kas.saldo) return reply(`Saldo tidak cukup.\n💰 Saldo: ${rp(kas.saldo)}`)
        push('out', amt, args.slice(2).join(' ') || 'pengeluaran')
        return reply(`✅ Pengeluaran ${rp(amt)} dicatat.\n💰 Saldo: *${rp(kas.saldo)}*`)
    }

    if (sub === 'iuran') {
        if (!admin) return needAdmin()
        const amt = args[1] === '0' ? 0 : parseAmt(args[1])
        if (amt == null) return reply(`Contoh: ${p}kas iuran 10k  (0 untuk menonaktifkan)`)
        kas.iuran = amt
        save()
        return reply(amt ? `✅ Iuran per member diatur *${rp(amt)}* untuk ${kas.period}.\nTandai lunas: ${p}kas bayar @user` : '✅ Iuran dinonaktifkan.')
    }

    if (sub === 'bayar') {
        if (!admin) return needAdmin()
        if (!kas.iuran) return reply(`Atur dulu iuran: ${p}kas iuran 10k`)
        const target = pickTargetJid(m, args.slice(1).join(' '))
        if (!target) return reply(`Tag atau reply member.\nContoh: ${p}kas bayar @user`)
        const id = userOf(target)
        if (kas.paid[id]) return reply(`@${id} sudah lunas untuk ${kas.period}.`, { mentions: [target] })
        kas.paid[id] = Date.now()
        push('in', kas.iuran, `iuran @${id} (${kas.period})`)
        return reply(`✅ @${id} lunas ${rp(kas.iuran)}.\n💰 Saldo: *${rp(kas.saldo)}*`, { mentions: [target] })
    }

    if (sub === 'belum') {
        if (!kas.iuran) return reply(`Iuran belum diatur. Admin: ${p}kas iuran 10k`)
        const meta = await getMeta(sock, jid, true).catch(() => null)
        if (!meta) return reply('Gagal mengambil data grup.')
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(userOf)
        const members = (meta.participants || []).filter(pt => !idsOf(pt).map(userOf).some(i => me.includes(i)))
        const unpaid = members.filter(pt => !idsOf(pt).map(userOf).some(i => kas.paid[i]))
        const total = members.length
        if (!unpaid.length) return reply(`🎉 Semua member sudah lunas untuk ${kas.period}.`)
        return reply(
            `*💸 BELUM BAYAR* — ${kas.period}\nIuran: ${rp(kas.iuran)}\nLunas: ${Object.keys(kas.paid).length}/${total}\n\n` +
            unpaid.map((pt, i) => `${i + 1}. @${userOf(pt.id)}`).join('\n'),
            { mentions: unpaid.map(pt => pt.id) }
        )
    }

    if (sub === 'periode') {
        if (!admin) return needAdmin()
        const name = args.slice(1).join(' ').slice(0, 40)
        if (!name) return reply(`Contoh: ${p}kas periode Desember 2026\n(mereset daftar lunas, saldo tetap)`)
        kas.period = name
        kas.paid = {}
        save()
        return reply(`✅ Periode baru: *${name}*\nDaftar lunas direset, saldo tetap ${rp(kas.saldo)}.`)
    }

    if (sub === 'undo') {
        if (!admin) return needAdmin()
        const last = kas.log.pop()
        if (!last) return reply('Belum ada catatan.')
        kas.saldo += last.type === 'in' ? -last.amt : last.amt
        const who = /iuran @(\d+)/.exec(last.note)
        if (who) delete kas.paid[who[1]]
        save()
        return reply(`↩️ Catatan terakhir dibatalkan (${last.type === 'in' ? '+' : '-'}${rp(last.amt)} ${last.note}).\n💰 Saldo: *${rp(kas.saldo)}*`)
    }

    if (sub === 'reset') {
        if (!admin) return needAdmin()
        if (args[1]?.toLowerCase() !== 'ya') return reply(`⚠️ Ini menghapus semua catatan dan saldo kas.\nKetik: *${p}kas reset ya*`)
        g.kas = { saldo: 0, log: [], iuran: 0, paid: {}, period: 'Periode 1' }
        save()
        return reply('✅ Kas grup direset.')
    }

    if (sub === 'log' || sub === 'riwayat') {
        if (!kas.log.length) return reply('Belum ada catatan kas.')
        const rows = kas.log.slice(-15).reverse().map(l => `${dt(l.t)} ${l.type === 'in' ? '➕' : '➖'} ${rp(l.amt)} — ${l.note}`)
        return reply(`*📒 RIWAYAT KAS* (15 terakhir)\n\n${rows.join('\n')}\n\n💰 Saldo: *${rp(kas.saldo)}*`)
    }

    // saldo
    const masuk = kas.log.filter(l => l.type === 'in').reduce((n, l) => n + l.amt, 0)
    const keluar = kas.log.filter(l => l.type === 'out').reduce((n, l) => n + l.amt, 0)
    return reply(
        `*💰 KAS GRUP*\nSaldo   : *${rp(kas.saldo)}*\nMasuk   : ${rp(masuk)}\nKeluar  : ${rp(keluar)}\n` +
        `${kas.iuran ? `Iuran   : ${rp(kas.iuran)}/member (${kas.period}, lunas ${Object.keys(kas.paid).length})\n` : ''}\n` +
        `${p}kas log • ${p}kas belum\n_Admin:_ ${p}kas masuk|keluar <jumlah> <ket>, ${p}kas iuran, ${p}kas bayar @user, ${p}kas periode, ${p}kas undo`
    )
}

handler.command = ['kas', 'kasgrup']
handler.help = ['kas']
handler.tags = ['group']
handler.group = true

export default handler
