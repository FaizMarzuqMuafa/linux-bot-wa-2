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

import { getOwners, saveDB } from '../../lib/core/runtime.js'
import { getStats } from '../../lib/security/access-control.js'
import { rpgStore } from '../../lib/core/plugin-engine.js'

const KEY = 'laporanharian'
const DEF = { on: false, jam: 21 }
const WIB = 7 * 36e5

const root = () => ((global.db.fitur ||= {}).ownerCfg ||= {})

const cfg = () => {
    if (!global.db) return { ...DEF }
    const r = root()
    if (!r[KEY]) {
        const old = global.db.fitur.cfg?.fitur?.laporanHarian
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

const fmt = (n) => Number(n || 0).toLocaleString('id-ID')
const wibDate = (t = Date.now()) => new Date(t + WIB)
const wibDayKey = (t = Date.now()) => wibDate(t).toISOString().slice(0, 10)
const jamFmt = (n) => `${String(n).padStart(2, '0')}:00 WIB`
const botName = () => (global.namebot || 'BOT').toUpperCase()
const owners = () => [...new Set(getOwners().map((n) => String(n).replace(/\D/g, '')).filter(Boolean))].map((n) => `${n}@s.whatsapp.net`)
const waSock = () => { const s = global.sock; return s && s.platform !== 'telegram' && s.platform !== 'discord' ? s : null }

async function laporanTick() {
    if (!global.db) return
    const c = cfg()
    if (!c.on) return
    const key = wibDayKey()
    const s = (global.db.fitur ||= {})
    if (wibDate().getUTCHours() < Number(c.jam) || s.laporan === key) return
    const sock = waSock()
    if (!sock) return
    s.laporan = key
    saveDB(global.db)

    const st = getStats()
    const cmds = st.commands.slice(0, 5).map(([k, n], i) => `${i + 1}. ${k} — ${n}x`).join('\n') || '-'
    const usr = st.users.slice(0, 5).map(([k, n], i) => `${i + 1}. ${k} — ${n}x`).join('\n') || '-'
    const text =
        `📊 *LAPORAN HARIAN ${botName()}*\n${key}\n\n` +
        `Command hari ini : ${fmt(st.today)}\n` +
        `Total command    : ${fmt(st.total)}\n` +
        `User terdaftar   : ${fmt(Object.keys(rpgStore().users || {}).length)}\n` +
        `Grup tercatat    : ${fmt(Object.keys(global.db.groups || {}).length)}\n` +
        `Marketplace aktif: ${fmt((s.market?.list || []).length)} listing\n` +
        `Clan             : ${fmt(Object.keys(s.clan || {}).length)}\n\n` +
        `*Command terpopuler*\n${cmds}\n\n*User paling aktif*\n${usr}`
    for (const to of owners()) await sock.sendMessage(to, { text }).catch(() => null)
}

if (global.__laporanTimer) clearInterval(global.__laporanTimer)
global.__laporanTimer = setInterval(() => laporanTick().catch((e) => console.error('[LAPORANHARIAN]', e.message)), 30_000)
global.__laporanTimer.unref?.()

let handler = async (m, { text, reply, usedPrefix, prefix }) => {
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()

    const view = (note = '') => {
        const c = cfg()
        return reply(
            `${note ? note + '\n\n' : ''}*▢ LAPORAN HARIAN*\n` +
            `Status          : ${c.on ? '✅ aktif' : '❌ mati'}\n` +
            `Jam kirim       : ${jamFmt(Number(c.jam))}\n` +
            `Terakhir terkirim: ${global.db?.fitur?.laporan || '-'}\n\n` +
            `Penggunaan:\n` +
            `${p}laporanharian on\n${p}laporanharian off\n${p}laporanharian jam <0-23>\n${p}laporanharian reset\n\n` +
            `Ringkasan aktivitas bot dikirim ke owner sekali sehari pada jam yang dipilih (WIB).`
        )
    }

    if (!sub || sub === 'status') return view()

    if (sub === 'on' || sub === 'off') {
        setCfg({ on: sub === 'on' })
        return view(`Laporan harian ${sub === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}`)
    }

    if (sub === 'jam') {
        const n = Number(args[1])
        if (args[1] === undefined || !Number.isInteger(n) || n < 0 || n > 23) return reply(`Contoh:\n${p}laporanharian jam 21\nIsi 0 sampai 23 (WIB).`)
        setCfg({ jam: n })
        return view(`Jam kirim: ${jamFmt(n)} ✅`)
    }

    if (sub === 'reset') {
        resetCfg()
        return view('Pengaturan laporan harian dikembalikan ke awal ↩️')
    }

    return view()
}

handler.help = ['laporanharian']
handler.tags = ['owner']
handler.command = ['laporanharian', 'laporanbot']
handler.owner = true

export default handler
