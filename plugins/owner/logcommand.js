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
import { getOwners, jidNumber, saveDB } from '../../lib/core/runtime.js'
import { getMeta } from '../../lib/platform/whatsapp/client.js'

const KEY = 'logcommand'
const DEF = { on: false, intervalMenit: 10, simpanFile: true, abaikanOwner: true, abaikanCommand: ['menu', 'ping'] }
const WIB = 7 * 36e5
const LOG_FILE = path.join(process.cwd(), 'database', 'logs', 'command.log')

const S = (global.__logcmd ||= { buf: [], last: Date.now() })

const root = () => ((global.db.fitur ||= {}).ownerCfg ||= {})

const cfg = () => {
    if (!global.db) return { ...DEF }
    const r = root()
    if (!r[KEY]) {
        const old = global.db.fitur.cfg?.fitur?.logCommand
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

const prefixOf = () => (Array.isArray(global.prefix) ? global.prefix.find((p) => typeof p === 'string' && p) : '') || '.'
const owners = () => [...new Set(getOwners().map((n) => String(n).replace(/\D/g, '')).filter(Boolean))].map((n) => `${n}@s.whatsapp.net`)
const waSock = () => { const s = global.sock; return s && s.platform !== 'telegram' && s.platform !== 'discord' ? s : null }
const bool = (v) => ({ on: true, ya: true, true: true, 1: true, off: false, tidak: false, false: false, 0: false })[String(v ?? '').toLowerCase()]
const yn = (b) => (b ? 'ya' : 'tidak')

function writeLogFile(line) {
    try {
        fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true })
        try { if (fs.statSync(LOG_FILE).size > 1024 * 1024) fs.renameSync(LOG_FILE, LOG_FILE + '.old') } catch {}
        fs.appendFileSync(LOG_FILE, line + '\n')
    } catch {}
}

async function flushLog(sockArg) {
    const sock = sockArg || waSock()
    if (!sock || !S.buf.length) return
    const items = S.buf.splice(0, S.buf.length)
    S.last = Date.now()
    const lines = items.slice(0, 25).map((e) => `• ${new Date(e.t + WIB).toISOString().slice(11, 16)} ${e.who} [${e.where}]\n   ${e.cmd}`)
    const text = `📋 *LOG PERINTAH* (${items.length})\n\n${lines.join('\n')}${items.length > 25 ? `\n\n…dan ${items.length - 25} lainnya (lihat database/logs/command.log)` : ''}`
    for (const to of owners()) await sock.sendMessage(to, { text }).catch(() => null)
}

async function logCommand(sock, m, { command, text, sender, isOwner }) {
    try {
        const c = cfg()
        if (!c.on) return
        if (c.abaikanOwner && isOwner) return
        if ((c.abaikanCommand || []).map((v) => String(v).toLowerCase()).includes(command)) return
        const where = m.isGroup ? `grup ${(await getMeta(sock, m.chat).catch(() => null))?.subject || m.chat}` : 'pribadi'
        const entry = { t: Date.now(), who: `${m.pushName || '-'} (${jidNumber(sender)})`, where, cmd: `${prefixOf()}${command}${text ? ' ' + String(text).slice(0, 80) : ''}` }
        if (c.simpanFile) writeLogFile(`${new Date(entry.t).toISOString()} | ${entry.who} | ${entry.where} | ${entry.cmd}`)
        S.buf.push(entry)
        if (!(Number(c.intervalMenit) > 0)) await flushLog(sock)
        else if (S.buf.length > 200) S.buf.shift()
    } catch (err) { console.error('[LOGCOMMAND]', err.message) }
}

;(global.fiturHooks ||= {}).log = logCommand

if (global.__logcmdTimer) clearInterval(global.__logcmdTimer)
global.__logcmdTimer = setInterval(async () => {
    try {
        if (!global.db) return
        const c = cfg()
        if (c.on && Number(c.intervalMenit) > 0 && Date.now() - S.last >= c.intervalMenit * 60000) await flushLog()
    } catch (e) { console.error('[LOGCOMMAND tick]', e.message) }
}, 30_000)
global.__logcmdTimer.unref?.()

let handler = async (m, { text, reply, usedPrefix, prefix }) => {
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || '').toLowerCase()

    const view = (note = '') => {
        const c = cfg()
        return reply(
            `${note ? note + '\n\n' : ''}*▢ LOG COMMAND*\n` +
            `Status        : ${c.on ? '✅ aktif' : '❌ mati'}\n` +
            `Interval      : ${Number(c.intervalMenit) > 0 ? `tiap ${c.intervalMenit} menit` : 'tiap command'}\n` +
            `Simpan file   : ${yn(c.simpanFile)}\n` +
            `Abaikan owner : ${yn(c.abaikanOwner)}\n\n` +
            `Penggunaan:\n` +
            `${p}logcommand on\n${p}logcommand off\n${p}logcommand interval <menit>\n${p}logcommand simpanfile on|off\n${p}logcommand abaikanowner on|off\n${p}logcommand reset\n\n` +
            `Interval 0 = kirim tiap ada command. Log juga tersimpan di database/logs/command.log.`
        )
    }

    if (!sub || sub === 'status') return view()

    if (sub === 'on' || sub === 'off') {
        setCfg({ on: sub === 'on' })
        return view(`Log command ${sub === 'on' ? 'dihidupkan ✅' : 'dimatikan ❌'}`)
    }

    if (sub === 'interval') {
        const n = Number(args[1])
        if (args[1] === undefined || !Number.isInteger(n) || n < 0 || n > 1440) return reply(`Contoh:\n${p}logcommand interval 10\n${p}logcommand interval 0\nIsi 0 sampai 1440 (menit).`)
        setCfg({ intervalMenit: n })
        return view(`Interval: ${n > 0 ? `tiap ${n} menit` : 'tiap command'} ✅`)
    }

    if (sub === 'simpanfile' || sub === 'abaikanowner') {
        const b = bool(args[1])
        if (b === undefined) return reply(`Contoh:\n${p}logcommand ${sub} on\n${p}logcommand ${sub} off`)
        setCfg(sub === 'simpanfile' ? { simpanFile: b } : { abaikanOwner: b })
        return view(`${sub === 'simpanfile' ? 'Simpan file' : 'Abaikan owner'}: ${yn(b)} ✅`)
    }

    if (sub === 'reset') {
        resetCfg()
        return view('Pengaturan log command dikembalikan ke awal ↩️')
    }

    return view()
}

handler.help = ['logcommand']
handler.tags = ['owner']
handler.command = ['logcommand', 'logcmd']
handler.owner = true

export default handler
