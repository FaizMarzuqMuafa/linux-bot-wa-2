/**
 * Kaguya MD V10 — ERRORLOG (owner)
 * Error command otomatis dikirim ke chat owner + disimpan 50 terakhir.
 * Butuh patch kecil di lib/handler.js (sudah ada di paket update ini).
 *
 * .errorlog on|off   .errorlog list   .errorlog clear
 */

import { ownerSet, commit, onOff, stateLabel, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const cfg = () => (ownerSet().errorlog ||= { on: false, items: [] })
const seen = (global.__errlogSeen ||= new Map())

global.reportCmdError = async (sock, m, ctx, err) => {
    const c = cfg()
    if (!c.on) return
    const msg = String(err?.message || err || 'unknown').slice(0, 300)
    const cmd = String(ctx?.command || '-')
    const item = {
        t: Date.now(), cmd, msg,
        jid: m?.chat || ctx?.jid || '',
        sender: String(ctx?.sender || m?.sender || '').split('@')[0],
        stack: String(err?.stack || '').split('\n').slice(1, 4).map(s => s.trim()).join(' | ').slice(0, 300)
    }
    c.items.push(item)
    if (c.items.length > 50) c.items.splice(0, c.items.length - 50)
    commit()

    const key = `${cmd}|${msg}`
    if (Date.now() - (seen.get(key) || 0) < 5 * 60_000) return
    seen.set(key, Date.now())
    if (seen.size > 300) seen.delete(seen.keys().next().value)

    const to = global.sock || sock
    const text =
        `🚨 *ERROR COMMAND*\nCommand : ${cmd}\nUser    : ${item.sender || '-'}\nChat    : ${item.jid.endsWith('@g.us') ? 'grup ' + item.jid : 'private'}\n` +
        `Pesan   : ${msg}\n${item.stack ? `Lokasi  : ${item.stack}` : ''}`
    for (const n of Array.isArray(global.owners) ? global.owners : []) {
        const num = String(n).replace(/\D/g, '')
        if (num) await to?.sendMessage?.(`${num}@s.whatsapp.net`, { text }).catch(() => null)
    }
}

let handler = async (m, { text, prefix, reply }) => {
    const p = prefix || '.'
    const c = cfg()
    const sub = String(text || '').trim().split(/\s+/)[0].toLowerCase()

    const flag = onOff(sub)
    if (flag !== null) {
        c.on = flag; commit()
        return reply(`Error log ${stateLabel(flag)}.${flag ? '\nError command baru dikirim ke chat owner (maks 1x / 5 menit untuk error yang sama).' : ''}`)
    }
    if (sub === 'clear') {
        c.items = []; commit()
        return reply('✅ Riwayat error dihapus.')
    }
    if (sub === 'list' || sub === 'riwayat') {
        if (!c.items.length) return reply('Belum ada error tercatat.')
        const rows = c.items.slice(-10).reverse().map((e, i) => `${i + 1}. *${e.cmd}* — ${fmtSpan(Date.now() - e.t)} lalu\n   ${e.msg.slice(0, 100)}`)
        return reply(`*🚨 ERROR TERAKHIR* (${c.items.length} tersimpan)\n\n${rows.join('\n')}`)
    }
    return reply(`*🚨 ERROR LOG*\nStatus: ${stateLabel(c.on)}\nTersimpan: ${c.items.length}\n\n${p}errorlog on / off\n${p}errorlog list\n${p}errorlog clear`)
}

handler.command = ['errorlog', 'errlog']
handler.help = ['errorlog on|off|list|clear']
handler.tags = ['owner']
handler.owner = true

export default handler
