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
import os from 'os'
import path from 'path'
import { spawn } from 'child_process'
import { saveDB } from '../../lib/core/runtime.js'
import { sleep } from '../../lib/core/runtime.js'

const MARKER = './database/runtime/restart.json'

function ensureWritableDir(dir) {
    const ok = () => {
        try {
            fs.mkdirSync(dir, { recursive: true })
            const probe = path.join(dir, `.w${process.pid}`)
            fs.writeFileSync(probe, '1')
            fs.unlinkSync(probe)
            return true
        } catch { return false }
    }
    if (ok()) return true
    try { fs.chmodSync(dir, 0o777) } catch {}
    if (ok()) return true
    try {
        const backup = `${dir}.old-${Date.now()}`
        fs.renameSync(dir, backup)
        fs.mkdirSync(dir, { recursive: true })
        for (const f of fs.readdirSync(backup)) {
            try { fs.cpSync(path.join(backup, f), path.join(dir, f), { recursive: true }) } catch {}
        }
        return ok()
    } catch { return false }
}

const MARKER_FALLBACK = path.join(os.tmpdir(), 'kaguya-restart.json')

function writeMarker(info) {
    const json = JSON.stringify(info)
    try {
        ensureWritableDir('./database/runtime')
        fs.writeFileSync(MARKER, json)
        return
    } catch (e) {
        console.error('[RESTART] Marker di database gagal, pakai folder sementara:', e.message)
    }
    try { fs.writeFileSync(MARKER_FALLBACK, json) } catch (e) {
        console.error('[RESTART] Marker cadangan juga gagal:', e.message)
    }
}

function readMarker() {
    for (const file of [MARKER, MARKER_FALLBACK]) {
        try {
            const info = JSON.parse(fs.readFileSync(file, 'utf8'))
            try { fs.unlinkSync(file) } catch {}
            return info
        } catch {}
    }
    return null
}

const MARKER_TTL = 5 * 60 * 1000

const FLUSH_DELAY = 1500

const READY_DELAY = 5500

const READY_TIMEOUT = 3 * 60 * 1000


global.__restartHandled ||= new Set()

let restarting = false

function pickMethod() {
    const forced = String(global.restartMode || 'auto').toLowerCase()
    if (forced === 'exit' || forced === 'spawn') return forced

    const managed =
        'pm_id' in process.env ||
        !!process.env.P_SERVER_UUID ||
        !!process.env.DYNO ||
        fs.existsSync('/.dockerenv')

    return managed ? 'exit' : 'spawn'
}

async function relaunch() {
    const method = pickMethod()
    console.log(`[RESTART] Merestart bot (metode: ${method})`)

    if (method === 'spawn') {
        const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], {
            cwd: process.cwd(),
            env: process.env,
            detached: true,
            stdio: 'inherit'
        })

        await new Promise((resolve, reject) => {
            child.once('spawn', resolve)
            child.once('error', reject)
        })

        child.unref()
        process.exit(0)
    }

    process.exit(1)
}

async function announceOnline(info, previous = null) {
    const deadline = Date.now() + READY_TIMEOUT

    while (Date.now() < deadline) {
        const sock = global.sock
        const open = sock && sock !== previous && (sock.ws?.isOpen ?? !!sock.user)

        if (open) {
            await sleep(READY_DELAY)
            if (global.sock !== sock) continue

            const took = ((Date.now() - info.at) / 1000).toFixed(1)
            const text = `Bot sudah online lagi (${took} detik).`

            try {
                if (info.key) await sock.sendMessage(info.jid, { text, edit: info.key })
                else await sock.sendMessage(info.jid, { text })
            } catch {
                try { await sock.sendMessage(info.jid, { text }) } catch {}
            }
            return
        }

        await sleep(1500)
    }
}

;(function resumeAfterRestart() {
    const info = readMarker()
    if (!info || !info.jid || Date.now() - info.at > MARKER_TTL) return
    if (info.id) global.__restartHandled.add(info.id)

    announceOnline(info).catch(e => console.error('[RESTART]', e.message))
})()

let handler = async (m, { sock, jid, text, reply, example }) => {
    const id = m.id || m.key?.id
    if (id && global.__restartHandled.has(id)) return

    if (restarting) return reply('Restart masih berjalan, tunggu sebentar.')

    const arg = (text || '').trim().toLowerCase()
    const soft = ['soft', 'reconnect'].includes(arg)
    if (arg && !soft && arg !== 'hard') return example('soft  (kosongkan untuk restart penuh)')

    restarting = true
    if (id) global.__restartHandled.add(id)

    const sent = await reply(soft ? 'Menyambungkan ulang koneksi...' : 'Merestart bot...')
    const info = { jid, key: sent?.key, id, at: Date.now(), mode: soft ? 'soft' : 'full' }

    try {
        if (soft) {
            sock.end(new Error('restart soft'))
            announceOnline(info, sock).finally(() => { restarting = false })
            return
        }

        writeMarker(info)
        try { saveDB(global.db) } catch {}

        await sleep(FLUSH_DELAY)
        await relaunch()
    } catch (e) {
        restarting = false
        try { fs.unlinkSync(MARKER) } catch {}
        try { fs.unlinkSync(MARKER_FALLBACK) } catch {}
        console.error('[RESTART]', e)
        await sock.sendMessage(jid, { text: `Gagal restart: ${e.message}`, ...(sent?.key ? { edit: sent.key } : {}) }).catch(() => null)
    }
}

handler.command = ['restart']
handler.tags = ['owner']
handler.owner = true

export default handler
