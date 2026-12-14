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
import chalk from 'chalk'
import { spawn } from 'child_process'
import { getOwners } from '../core/runtime.js'

const DEFAULTS = {
    enabled: true,
    notify: true,
    checkMs: 30_000,
    graceMs: 45_000,
    deadSocketMs: 90_000,
    connectStuckMs: 180_000,
    repeatAlertMs: 15 * 60_000,
    processRestartAfter: 10
}

const cfg = () => ({ ...DEFAULTS, ...(global.healthcheck || {}) })

const REASONS = {
    401: 'Session logout / tidak valid',
    403: 'Akun ditolak WhatsApp (kemungkinan dibatasi)',
    408: 'Koneksi timeout',
    411: 'Data multi-device tidak cocok',
    428: 'Koneksi ditutup',
    440: 'Session dipakai instance lain',
    500: 'Session rusak',
    503: 'Layanan WhatsApp tidak tersedia'
}

const ACTIONS = {
    401: 'Session sudah dihapus. Lakukan pairing ulang dari terminal.',
    403: 'Cek WhatsApp di HP (pesan pembatasan / "Minta peninjauan"), tunggu beberapa jam, lalu jalankan ulang bot.',
    440: 'Matikan instance lain yang memakai session ini, lalu restart bot.'
}

const log = (color, msg) => console.log(color(`[ HEALTH ] ${msg}`))
const describe = (code) => `${REASONS[code] || 'Penyebab tidak diketahui'}${code ? ` (${code})` : ''}`

function fmtDur(ms) {
    const s = Math.max(0, Math.round(ms / 1000))
    if (s < 60) return `${s} detik`
    const m = Math.floor(s / 60)
    if (m < 60) return `${m} menit ${s % 60} detik`
    const h = Math.floor(m / 60)
    return `${h} jam ${m % 60} menit`
}

const fmtWib = (ts) => new Date(ts).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false })

let outage = null
let monitor = null
let restarting = false

async function sendTelegramOwners(text) {
    let sent = false
    const tg = global.tgSock
    const ids = [].concat(global.telegram?.owners || []).filter(Boolean)
    if (tg && ids.length) {
        for (const id of ids) {
            await tg.sendMessage(`${String(id).replace(/\D/g, '')}@telegram`, { text }).catch(() => null)
        }
        sent = true
    }
    const dc = global.dcSock
    const dcIds = [].concat(global.discord?.owners || []).filter(Boolean)
    if (dc && dcIds.length) {
        for (const id of dcIds) {
            await dc.sendMessage(`${String(id).replace(/\D/g, '')}@discord`, { text }).catch(() => null)
        }
        sent = true
    }
    return sent
}

async function sendWaOwners(sock, text) {
    const numbers = [...new Set(getOwners().map(n => String(n).replace(/\D/g, '')).filter(Boolean))]
    for (const n of numbers) {
        await sock.sendMessage(`${n}@s.whatsapp.net`, { text }).catch(() => null)
    }
}

async function alert(kind, attempts = 0) {
    if (!outage) return
    const c = cfg()
    const now = Date.now()
    outage.alerted = true
    outage.lastAlert = now

    const head = kind === 'fatal'
        ? `🛑 *${global.namebot || 'Bot'}* terputus dan butuh tindakan`
        : kind === 'still'
            ? `⚠️ *${global.namebot || 'Bot'}* masih belum tersambung ke WhatsApp`
            : `⚠️ *${global.namebot || 'Bot'}* terputus dari WhatsApp`

    const lines = [
        head,
        '',
        `Sebab : ${describe(outage.code)}`,
        `Sejak : ${fmtWib(outage.since)} WIB (${fmtDur(now - outage.since)} lalu)`,
        `Percobaan sambung ulang : ${attempts || outage.attempts || 0}`
    ]
    if (kind === 'fatal') lines.push('', ACTIONS[outage.code] || 'Periksa terminal bot.')
    else lines.push('', 'Bot masih mencoba menyambung otomatis.')

    const text = lines.join('\n')
    log(chalk.red, text.replace(/\*/g, '').replace(/\n+/g, ' | '))

    if (c.notify) await sendTelegramOwners(text).catch(() => null)
}

function relaunchMethod() {
    const forced = String(global.restartMode || 'auto').toLowerCase()
    if (forced === 'exit' || forced === 'spawn') return forced
    const managed = 'pm_id' in process.env || !!process.env.P_SERVER_UUID || !!process.env.DYNO || fs.existsSync('/.dockerenv')
    return managed ? 'exit' : 'spawn'
}

async function restartProcess(attempts) {
    if (restarting) return
    restarting = true

    const method = relaunchMethod()
    const text = `🔁 *${global.namebot || 'Bot'}* gagal menyambung ${attempts}x berturut-turut. Proses direstart otomatis (${method}).`
    log(chalk.hex('#FFB3D1'), text.replace(/\*/g, ''))
    if (cfg().notify) await sendTelegramOwners(text).catch(() => null)

    setTimeout(() => {
        if (method === 'spawn') {
            try {
                const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], {
                    cwd: process.cwd(),
                    env: process.env,
                    detached: true,
                    stdio: 'inherit'
                })
                child.unref()
                process.exit(0)
            } catch (e) {
                log(chalk.red, `gagal spawn ulang: ${e.message}`)
                restarting = false
                return
            }
        }
        process.exit(1)
    }, 3000)
}

export function healthDisconnected({ code, attempts = 0, halted = false } = {}) {
    if (!cfg().enabled) return
    if (code === 515) return

    const now = Date.now()
    if (!outage) outage = { since: now, code, attempts, alerted: false, lastAlert: 0, fatalSent: false }
    outage.code = code
    outage.attempts = attempts

    if ((halted || code === 401) && !outage.fatalSent) {
        outage.fatalSent = true
        alert('fatal', attempts).catch(() => null)
    }
}

export async function healthConnected(sock) {
    if (!outage) return
    const c = cfg()
    const o = outage
    outage = null

    if (!c.enabled) return
    const down = Date.now() - o.since
    if (!o.alerted && down < c.graceMs) return

    const text = [
        `✅ *${global.namebot || 'Bot'}* tersambung kembali`,
        '',
        `Putus selama : ${fmtDur(down)}`,
        `Sebab : ${describe(o.code)}`,
        `Percobaan sambung ulang : ${o.attempts || 0}`,
        `Waktu : ${fmtWib(Date.now())} WIB`
    ].join('\n')

    log(chalk.hex('#38B6FF'), `tersambung kembali setelah ${fmtDur(down)}`)
    if (!c.notify) return

    await sendWaOwners(sock, text).catch(() => null)
    if (o.alerted) await sendTelegramOwners(text).catch(() => null)
}

export function startHealthMonitor({ getState, restart }) {
    if (monitor) return () => {}
    let fixing = false

    monitor = setInterval(async () => {
        const c = cfg()
        if (!c.enabled || fixing) return
        const s = getState()
        if (!s) return

        const now = Date.now()
        const age = now - s.since
        let reason = null

        if (s.state === 'open') {
            if (s.sock?.ws && s.sock.ws.isOpen === false && age > c.deadSocketMs) reason = 'websocket mati padahal status open'
        } else if (s.state === 'connecting') {
            if (s.registered && age > c.connectStuckMs) reason = 'macet saat menyambung'
        } else if (s.state === 'closed') {
            if (!s.reconnectPending && !s.halted && age > 30_000) reason = 'terputus dan tidak ada jadwal reconnect'
        }

        fixing = true
        try {
            if (reason) {
                log(chalk.hex('#FFB3D1'), `${reason} -> menyambung ulang`)
                if (!outage && s.registered) outage = { since: s.since, code: undefined, attempts: s.attempts || 0, alerted: false, lastAlert: 0, fatalSent: false }
                await restart(reason)
            }

            if (s.state !== 'open' && s.registered && !outage) {
                outage = { since: s.since, code: undefined, attempts: s.attempts || 0, alerted: false, lastAlert: 0, fatalSent: false }
            }

            if (outage && s.state !== 'open') {
                outage.attempts = s.attempts || outage.attempts

                if (!outage.alerted && now - outage.since >= c.graceMs) {
                    await alert(s.halted ? 'fatal' : 'down', outage.attempts)
                } else if (outage.alerted && now - outage.lastAlert >= c.repeatAlertMs) {
                    await alert('still', outage.attempts)
                }

                if (c.processRestartAfter > 0 && outage.attempts >= c.processRestartAfter && !s.halted) {
                    await restartProcess(outage.attempts)
                }
            }
        } catch (e) {
            log(chalk.red, `pemeriksaan gagal: ${e.message}`)
        } finally {
            fixing = false
        }
    }, cfg().checkMs)

    monitor.unref()
    return () => { clearInterval(monitor); monitor = null }
}
