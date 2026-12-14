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

import axios from 'axios'
import crypto from 'crypto'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const API = 'https://api.linode.com/v4'
const LINE = '─────────────────────'
const B = (t) => `*${t}*`
const CFG = () => global.linode || {}
const TOKEN = () => CFG().token || process.env.LINODE_TOKEN || ''
const REGION = () => CFG().region || 'ap-south'
const IMAGE = () => CFG().image || 'linode/ubuntu22.04'

const PLANS = {
    linode2gb: { type: 'g6-standard-1', ram: '2GB' },
    linode4gb: { type: 'g6-standard-2', ram: '4GB' },
    linode8gb: { type: 'g6-standard-4', ram: '8GB' },
    linode16gb: { type: 'g6-standard-8', ram: '16GB' }
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const validId = (s) => /^\d{4,15}$/.test(String(s || '').trim())
const publicIp = (l) => l?.ipv4?.[0] || '-'

function genPassword(length = 14) {
    const set = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%'
    const bytes = crypto.randomBytes(length)
    let out = ''
    for (let i = 0; i < length; i++) out += set[bytes[i] % set.length]
    return out
}

async function call(method, path, body) {
    try {
        const r = await axios({
            method, url: API + path, data: body, timeout: 30000,
            headers: { Authorization: `Bearer ${TOKEN()}`, 'Content-Type': 'application/json' },
            validateStatus: () => true
        })
        const ok = r.status >= 200 && r.status < 300
        return { ok, status: r.status, data: r.data, error: ok ? null : (r.data?.errors?.[0]?.reason || `HTTP ${r.status}`) }
    } catch (e) {
        return { ok: false, status: 0, data: null, error: e.message }
    }
}

function errText(prefix, command, r) {
    const hint = r?.status === 401 ? 'Token Linode salah / kadaluarsa.'
        : r?.status === 403 ? 'Token tidak punya izin (scope) untuk aksi ini.'
        : r?.status === 404 ? 'ID Linode tidak ditemukan.'
        : r?.status === 429 ? 'Terlalu banyak permintaan, coba lagi sebentar.'
        : 'Coba lagi nanti. Kalau terus berulang, hubungi owner.'
    return `☾ ${B('GAGAL')}\n${LINE}\nCommand : ${prefix}${command}\nAlasan  : ${r?.error || 'tidak diketahui'}\n\n${hint}`
}

const ACTIONS = {
    onlinode: ['POST', '/boot', 'DIHIDUPKAN'],
    offlinode: ['POST', '/shutdown', 'DIMATIKAN'],
    rebootlinode: ['POST', '/reboot', 'DI-REBOOT'],
    delinode: ['DELETE', '', 'DIHAPUS']
}

const busy = new Set()

async function run(m, ctx) {
    const { sock, reply, prefix, command, text } = ctx
    if (!ctx.isOwner) return reply(global.mess.owner)
    if (!TOKEN()) {
        return reply(`☾ ${B('TOKEN LINODE BELUM DISET')}\n${LINE}\nIsi di config.js:\n\nglobal.linode = {\n    token: "TOKEN_LINODE"\n}\n\nBuat token (Read/Write) di cloud.linode.com/profile/tokens`)
    }
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)

    const spec = PLANS[command]
    if (spec) {
        const label = args[0]
        if (!label) {
            return reply([
                `☾ ${B('FORMAT')}`, `${prefix}${command} <label>`, `Contoh : ${prefix}${command} myserver`, '',
                B('Paket tersedia'), ...Object.entries(PLANS).map(([k, s]) => `• ${prefix}${k} — ${s.ram} RAM`)
            ].join('\n'))
        }
        if (!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,31}$/.test(label)) return reply('Label 3-32 karakter: huruf, angka, titik, minus, underscore.')
        const key = label.toLowerCase()
        if (busy.has(key)) return reply('VPS dengan label itu sedang dibuat.')
        busy.add(key)
        try {
            const password = genPassword()
            await reply(`☾ ${B('MEMBUAT LINODE')}\n${LINE}\nLabel  : ${label}\nRAM    : ${spec.ram}\nRegion : ${REGION()}`)
            const created = await call('POST', '/linode/instances', {
                label, region: REGION(), type: spec.type, image: IMAGE(),
                root_pass: password, backups_enabled: false
            })
            if (!created.ok) return reply(errText(prefix, command, created))

            const id = created.data.id
            await reply(`☾ ${B('MENUNGGU LINODE SIAP')}\n${LINE}\nID : ${id}\nEstimasi sekitar 1 menit.`)

            let info = created.data
            for (let i = 0; i < 18; i++) {
                await sleep(10000)
                const r = await call('GET', `/linode/instances/${id}`)
                if (r.ok) { info = r.data; if (info.status === 'running') break }
            }
            const detail = [
                `☾ ${B('LINODE BERHASIL DIBUAT')}`, LINE,
                `ID       : ${id}`, `Label    : ${label}`, `IP       : ${publicIp(info)}`, `User     : root`, `Password : ${password}`, LINE,
                `RAM      : ${spec.ram}`, `Region   : ${REGION()}`, `Image    : ${IMAGE()}`, `Status   : ${info.status}`, LINE,
                'Simpan data ini baik-baik. Password tidak bisa dikirim ulang.'
            ].join('\n')
            const sent = await sock.sendMessage(m.sender, { text: detail }).then(() => true).catch(() => false)
            return reply(sent
                ? `☾ ${B('LINODE SIAP')}\n${LINE}\nData login dikirim ke chat pribadi kamu.`
                : `☾ ${B('LINODE SIAP')}\n${LINE}\nDM gagal, jadi data login ditampilkan di sini:\n\n${detail}`)
        } finally { busy.delete(key) }
    }

    if (command === 'listlinode' || command === 'sisalinode') {
        const r = await call('GET', '/linode/instances?page_size=100')
        if (!r.ok) return reply(errText(prefix, command, r))
        const list = r.data.data || []
        if (command === 'sisalinode') return reply(`☾ ${B('TOTAL LINODE AKTIF')}\n${LINE}\n${list.length} VPS`)
        if (!list.length) return reply(`☾ ${B('LIST LINODE')}\n${LINE}\nBelum ada VPS.`)
        const rows = list.map(l => [
            `${l.status === 'running' ? '🟢' : '🔴'} ${B(l.label)}`,
            `ID     : ${l.id}`, `IP     : ${publicIp(l)}`, `Status : ${l.status}`, `Region : ${l.region}`
        ].join('\n'))
        return reply([`☾ ${B('LIST LINODE')}`, `Total : ${list.length} VPS`, LINE, rows.join('\n\n')].join('\n'))
    }

    if (command === 'saldolinode') {
        const r = await call('GET', '/account')
        if (!r.ok) return reply(errText(prefix, command, r))
        const usd = (n) => `$${Number(n || 0).toFixed(2)}`
        return reply(`☾ ${B('SALDO AKUN LINODE')}\n${LINE}\nSaldo         : ${usd(r.data.balance)}\nBelum ditagih : ${usd(r.data.balance_uninvoiced)}\n\nSaldo negatif berarti kredit tersisa.`)
    }

    const id = args[0]
    if (!validId(id)) return reply(`☾ ${B('FORMAT')}\n${prefix}${command} <linode_id>${command === 'rebuildlinode' ? ' [image]' : ''}\n\nLihat ID lewat ${prefix}listlinode`)

    if (command === 'cekvpslinode') {
        const r = await call('GET', `/linode/instances/${id}`)
        if (!r.ok) return reply(errText(prefix, command, r))
        const l = r.data
        return reply([
            `☾ ${B('DETAIL LINODE')}`, LINE,
            `ID     : ${l.id}`, `Label  : ${l.label}`, `Status : ${l.status}`, `Region : ${l.region}`,
            `Tipe   : ${l.type}`, `RAM    : ${l.specs?.memory ? l.specs.memory + ' MB' : '-'}`,
            `Disk   : ${l.specs?.disk ? Math.round(l.specs.disk / 1024) + ' GB' : '-'}`, `IP     : ${(l.ipv4 || []).join(', ') || '-'}`
        ].join('\n'))
    }

    if (command === 'rebuildlinode') {
        const image = args[1] || IMAGE()
        const password = genPassword()
        const r = await call('POST', `/linode/instances/${id}/rebuild`, { image, root_pass: password })
        if (!r.ok) return reply(errText(prefix, command, r))
        const detail = `☾ ${B('LINODE DI-REBUILD')}\n${LINE}\nID       : ${id}\nImage    : ${image}\nUser     : root\nPassword : ${password}`
        const sent = await sock.sendMessage(m.sender, { text: detail }).then(() => true).catch(() => false)
        return reply(sent ? `☾ ${B('REBUILD DIMULAI')}\n${LINE}\nPassword baru dikirim ke chat pribadi kamu.` : detail)
    }

    const act = ACTIONS[command]
    if (!act) return
    const r = await call(act[0], `/linode/instances/${id}${act[1]}`)
    if (!r.ok) return reply(errText(prefix, command, r))
    return reply(`☾ ${B('LINODE ' + act[2])}\n${LINE}\nID : ${id}`)
}

const handler = async (m, ctx) => {
    try { return await run(m, ctx) }
    catch (e) { return ctx.reply(`☾ ${B('GAGAL')}\n${LINE}\nCommand : ${ctx.prefix || '.'}${ctx.command}\nAlasan  : ${e.message}`) }
}

handler.command = [...Object.keys(PLANS), 'listlinode', 'onlinode', 'offlinode', 'rebootlinode', 'rebuildlinode', 'delinode', 'saldolinode', 'sisalinode', 'cekvpslinode']
handler.help = ['linode']
handler.tags = ['cloud']
handler.owner = true

export default oneCommand(handler, 'linode', { menu: true })
