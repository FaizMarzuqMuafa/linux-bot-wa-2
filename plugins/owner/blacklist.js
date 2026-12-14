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

import { jidNumber, isLidJid, resolvePhone, saveDB } from '../../lib/core/runtime.js'

const KEY = 'blacklist'
const DEF = { on: false, nomor: [], grup: [], command: [], kata: [], balas: false, pesan: 'Kamu masuk blacklist bot ini.' }
const LISTS = ['nomor', 'grup', 'command', 'kata']

const root = () => ((global.db.fitur ||= {}).ownerCfg ||= {})

const cfg = () => {
    if (!global.db) return { ...DEF }
    const r = root()
    if (!r[KEY]) {
        const old = global.db.fitur.cfg?.fitur?.blacklist
        r[KEY] = old && typeof old === 'object' ? { ...old } : {}
    }
    return { ...DEF, ...r[KEY] }
}

const setCfg = (patch) => {
    cfg()
    root()[KEY] = { ...root()[KEY], ...patch }
    saveDB(global.db)
}

const resetCfg = () => {
    root()[KEY] = {}
    saveDB(global.db)
}

const normNum = (n) => {
    n = String(n || '').replace(/\D/g, '')
    if (n.startsWith('0')) n = '62' + n.slice(1)
    return n
}
const warned = (global.__blWarned ||= new Map())

async function isBlacklisted(sock, m, { sender, command, text, isOwner }) {
    try {
        const c = cfg()
        if (!c.on || isOwner) return false
        let why = null
        if ((c.grup || []).includes(m.chat)) why = 'grup'
        if (!why && command && (c.command || []).map((v) => String(v).toLowerCase()).includes(command)) why = 'command'
        if (!why && command && (c.kata || []).length) {
            const low = `${command} ${text || ''}`.toLowerCase()
            if (c.kata.some((k) => k && low.includes(String(k).toLowerCase()))) why = 'kata'
        }
        if (!why && (c.nomor || []).length) {
            const list = c.nomor.map(normNum)
            const ids = [jidNumber(sender), jidNumber(m.key?.participantPn)]
            if (isLidJid(sender)) ids.push(await resolvePhone(sock, sender).catch(() => null))
            if (ids.filter(Boolean).map(normNum).some((n) => list.includes(n))) why = 'nomor'
        }
        if (!why) return false
        if (c.balas && why !== 'grup' && command) {
            const k = `${m.chat}|${sender}`
            if (Date.now() - (warned.get(k) || 0) > 6 * 36e5) {
                warned.set(k, Date.now())
                await m.reply(c.pesan).catch(() => null)
            }
        }
        return true
    } catch { return false }
}

;(global.fiturHooks ||= {}).blacklist = isBlacklisted

const bool = (v) => ({ on: true, ya: true, true: true, 1: true, off: false, tidak: false, false: false, 0: false })[String(v ?? '').toLowerCase()]
const yn = (b) => (b ? 'ya' : 'tidak')

let handler = async (m, { text, reply, usedPrefix, prefix }) => {
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()

    const view = (note = '') => {
        const c = cfg()
        return reply(
            `${note ? note + '\n\n' : ''}*▢ BLACKLIST*\n` +
            `Status     : ${c.on ? '✅ aktif' : '❌ mati'}\n` +
            `Balas user : ${yn(c.balas)}\n` +
            LISTS.map((l) => `Daftar ${l}: ${(c[l] || []).length ? c[l].join(', ') : '-'}`).join('\n') + '\n\n' +
            `Penggunaan:\n` +
            `${p}blacklist on\n${p}blacklist off\n${p}blacklist balas on|off\n${p}blacklist tambah <nomor|grup|command|kata> <nilai>\n${p}blacklist hapus <nomor|grup|command|kata> <nilai>\n${p}blacklist reset\n\n` +
            `Contoh:\n${p}blacklist tambah nomor 628123456789\n${p}blacklist hapus kata spam\n\n` +
            `Owner selalu lolos. Nomor, grup, command, atau kata yang cocok diabaikan total oleh bot.`
        )
    }

    if (!sub || sub === 'status' || sub === 'list') return view()

    if (sub === 'on' || sub === 'off') {
        setCfg({ on: sub === 'on' })
        return view(`Blacklist ${sub === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}`)
    }

    if (sub === 'balas') {
        const b = bool(args[1])
        if (b === undefined) return reply(`Contoh:\n${p}blacklist balas on\n${p}blacklist balas off`)
        setCfg({ balas: b })
        return view(`Balas user: ${yn(b)} ✅`)
    }

    if (sub === 'reset') {
        resetCfg()
        return view('Pengaturan blacklist dikembalikan ke awal (daftar dikosongkan) ↩️')
    }

    if (sub === 'tambah' || sub === 'hapus' || sub === 'add' || sub === 'del') {
        const add = sub === 'tambah' || sub === 'add'
        const list = (args[1] || '').toLowerCase()
        let val = args.slice(2).join(' ').trim()
        if (!LISTS.includes(list) || !val) return reply(`Contoh:\n${p}blacklist tambah nomor 628123456789\n${p}blacklist hapus kata spam\nJenis: ${LISTS.join(' | ')}`)
        if (list === 'nomor') val = val.replace(/\D/g, '').replace(/^0/, '62')
        if (list === 'command') val = val.replace(/^[^\w]+/, '').toLowerCase()
        if (!val) return reply('Nilainya tidak valid.')
        const cur = [...(cfg()[list] || [])]
        const has = cur.map((x) => String(x).toLowerCase()).includes(val.toLowerCase())
        if (add && has) return view(`${val} sudah ada di daftar ${list}.`)
        if (!add && !has) return view(`${val} tidak ada di daftar ${list}.`)
        setCfg({ [list]: add ? [...cur, val] : cur.filter((x) => String(x).toLowerCase() !== val.toLowerCase()) })
        return view(`${val} ${add ? 'ditambahkan ke' : 'dihapus dari'} daftar ${list} ✅`)
    }

    return view()
}

handler.help = ['blacklist']
handler.tags = ['owner']
handler.command = ['blacklist']
handler.owner = true

export default handler
