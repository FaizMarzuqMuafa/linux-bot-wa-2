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

import { createVoiceManager } from '../voice.js'
import { API_VERSION, INTENT, cfg, idOf, resolveCallback, sleep, userJid } from './api-helpers.js'
import { FATAL_CLOSE, buildMessage, createDiscordSock, openWebSocket } from './socket.js'


export async function startDiscord({ token, handler, schedule, prefix = () => '.', helpers = {}, log } = {}) {
    if (!token) throw new Error('Token Discord kosong')
    const say = log || ((level, msg) => console.log(`[ DISCORD ] ${msg}`))
    const sock = createDiscordSock(token, helpers)
    const run = schedule || ((key, fn) => fn())
    const api = sock.dc.api

    const ctrl = { stopped: false, fatal: false, ws: null, hb: null, seq: null, sessionId: null, resumeUrl: null, acked: true, content: cfg().messageContent !== false, ready: false }

    let me = null
    for (let wait = 2000; !ctrl.stopped;) {
        try { me = await api('GET', '/users/@me'); break } catch (e) {
            if (e.status === 401) throw new Error('Token Discord tidak valid. Cek lagi token dari Discord Developer Portal.')
            say('warn', `Belum bisa menghubungi Discord (${e.message}), coba lagi ${Math.round(wait / 1000)} detik...`)
            await sleep(wait); wait = Math.min(wait * 2, 30_000)
        }
    }
    if (!me) throw new Error('Dihentikan sebelum tersambung')
    sock.user = { id: userJid(me.id), name: me.global_name || me.username, username: me.username || '' }
    const appId = String(me.id)

    const sendGateway = (op, d) => {
        const ws = ctrl.ws
        if (!ws || ws.readyState !== 1) return false
        try { ws.send(JSON.stringify({ op, d })); return true } catch { return false }
    }
    const voice = createVoiceManager({ sendGateway, botId: appId, log: (m2) => say('info', m2) })
    sock.dc.voice = voice

    const ownersEmpty = () => !([].concat(cfg().owners || []).filter(Boolean).length)

    async function registerSlash() {
        if (cfg().registerSlash === false) return
        try {
            await api('PUT', `/applications/${appId}/commands`, {
                json: [
                    { name: 'menu', description: 'Daftar fitur bot', type: 1 },
                    { name: 'ping', description: 'Cek bot hidup', type: 1 },
                    { name: 'myid', description: 'Lihat ID Discord kamu', type: 1 },
                    {
                        name: 'cmd', description: 'Jalankan command bot apa saja', type: 1,
                        options: [
                            { type: 3, name: 'command', description: 'Nama command, contoh: play', required: true },
                            { type: 3, name: 'args', description: 'Isi / argumen command', required: false }
                        ]
                    }
                ]
            })
        } catch (e) { say('warn', `Gagal mendaftarkan slash command: ${e.message}`) }
    }

    const infoText = (m, pfx) => {
        const lines = [
            `Halo ${m.pushName}! Bot *${global.namebot || 'Bot'}* aktif di Discord.`,
            '',
            `ID Discord kamu: \`${idOf(m.sender)}\``,
            `ID channel ini: \`${m.channelId}\``,
            '',
            `Ketik ${pfx || '/'}menu untuk melihat fitur.`
        ]
        if (ownersEmpty()) lines.push('', 'Owner Discord belum diatur. Isi ID kamu di `global.discord.owners` pada config.js supaya command owner bisa dipakai.')
        return lines.join('\n')
    }

    async function dispatchRaw(raw) {
        if (cfg().maxAgeSec && raw.timestamp && Date.now() - Date.parse(raw.timestamp) > Number(cfg().maxAgeSec) * 1000) return
        const m = buildMessage(sock, raw, { prefix })
        if (!m) return

        const pfx = prefix()
        const first = String(m.body || '').trim().split(/\s+/)[0].toLowerCase()
        if (/^[.!,/]?myid$/.test(first)) {
            await sock.sendMessage(m.chat, { text: infoText(m, pfx) }, { quoted: m }).catch(() => null)
            return
        }

        await run(m.chat, async () => {
            try { await handler(sock, m) } catch (e) { say('error', `handler: ${e.message}`) }
        })
    }

    async function interactionCallback(it, body) {
        await api('POST', `/interactions/${it.id}/${it.token}/callback`, { json: body }).catch(e => say('warn', `interaction callback: ${e.message}`))
    }

    async function dispatchInteraction(it) {
        const user = it.member?.user || it.user
        if (!user || user.bot) return
        const base = {
            channel_id: it.channel_id, guild_id: it.guild_id, author: user,
            member: it.member ? { ...it.member, permissions: it.member.permissions } : undefined,
            mentions: [], attachments: [], timestamp: new Date().toISOString(), _synthetic: true
        }
        const pfx = prefix() || ''

        if (it.type === 2) {
            const name = it.data?.name
            const opts = Object.fromEntries((it.data?.options || []).map(o => [o.name, o.value]))
            let line
            if (name === 'cmd') line = `${pfx}${String(opts.command || '').replace(/^[^\w]+/, '')} ${opts.args || ''}`.trim()
            else if (name === 'myid') line = `${pfx}myid`
            else line = `${pfx}${name}`
            await interactionCallback(it, { type: 4, data: { content: `⏳ \`${line}\``, flags: 64 } })
            return dispatchRaw({ ...base, id: it.id, content: line })
        }

        if (it.type === 3) {
            await interactionCallback(it, { type: 6 })
            const data = it.data?.component_type === 3 ? it.data?.values?.[0] : it.data?.custom_id
            const text = resolveCallback(data)
            if (!text) return
            return dispatchRaw({ ...base, id: it.id, content: String(text), _cbId: `cb${it.id}` })
        }
    }

    function dispatch(t, d) {
        if (t === 'VOICE_STATE_UPDATE' || t === 'VOICE_SERVER_UPDATE') return voice.onGatewayEvent(t, d)
        if (t === 'MESSAGE_CREATE') {
            if (d.type !== 0 && d.type !== 19) return
            return dispatchRaw(d)
        }
        if (t === 'INTERACTION_CREATE') return dispatchInteraction(d)
        if (t === 'GUILD_CREATE') {
            voice.onGatewayEvent(t, d)
            for (const c of d.channels || []) sock.dc.channelGuild.set(String(c.id), String(d.id))
            for (const c of d.threads || []) sock.dc.channelGuild.set(String(c.id), String(d.id))
        }
        if (t === 'CHANNEL_CREATE' && d.guild_id) sock.dc.channelGuild.set(String(d.id), String(d.guild_id))
    }

    let resolveReady
    const readyP = new Promise(r => { resolveReady = r })

    const intents = () => INTENT.GUILDS | INTENT.GUILD_VOICE_STATES | INTENT.GUILD_MESSAGES | INTENT.DIRECT_MESSAGES | (ctrl.content ? INTENT.MESSAGE_CONTENT : 0)

    function stopHeartbeat() { if (ctrl.hb) { clearInterval(ctrl.hb); clearTimeout(ctrl.hb); ctrl.hb = null } }

    async function connect() {
        let backoff = 1000
        while (!ctrl.stopped) {
            const url = `${ctrl.resumeUrl || cfg().gatewayUrl || 'wss://gateway.discord.gg'}`.replace(/\/+$/, '') + `/?v=${API_VERSION}&encoding=json`
            let closeInfo
            try {
                closeInfo = await session(url)
            } catch (e) {
                closeInfo = { code: 0, reason: e.message }
            }
            stopHeartbeat()
            if (ctrl.stopped) break
            const { code, reason } = closeInfo || {}
            if (ctrl.ready) { backoff = 1000; ctrl.ready = false }

            if (code === 4014) {
                if (ctrl.content) {
                    say('warn', 'Intent "Message Content" belum aktif di Developer Portal. Lanjut tanpa itu: bot hanya baca DM, mention, dan slash command. Aktifkan di Bot > Privileged Gateway Intents > Message Content Intent.')
                    ctrl.content = false; ctrl.sessionId = null; ctrl.resumeUrl = null; continue
                }
                say('error', 'Intent ditolak Discord (4014).'); ctrl.fatal = true; break
            }
            if (FATAL_CLOSE.has(code)) { say('error', `Gateway ditutup permanen (${code}${reason ? `: ${reason}` : ''}). Cek token / intents.`); ctrl.fatal = true; break }
            if (code === 4007 || code === 4009) { ctrl.sessionId = null; ctrl.seq = null; ctrl.resumeUrl = null }

            say('warn', `Gateway terputus (${code || 'error'}${reason ? `: ${reason}` : ''}), menyambung lagi ${Math.round(backoff / 1000)} detik...`)
            await sleep(backoff); backoff = Math.min(backoff * 2, 30_000)
        }
        resolveReady(false)
    }

    function session(url) {
        return new Promise(async (resolve) => {
            let ws
            try { ws = await openWebSocket(url) } catch (e) { return resolve({ code: 0, reason: e.message }) }
            ctrl.ws = ws
            let done = false
            const finish = (code, reason) => { if (done) return; done = true; stopHeartbeat(); resolve({ code, reason }) }
            const send = (op, d) => { try { ws.send(JSON.stringify({ op, d })) } catch { } }

            ws.addEventListener('message', (ev) => {
                let p
                try { p = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString()) } catch { return }
                if (p.s != null) ctrl.seq = p.s
                switch (p.op) {
                    case 10: {
                        const every = p.d.heartbeat_interval
                        ctrl.acked = true
                        stopHeartbeat()
                        const beat = () => {
                            if (!ctrl.acked) { try { ws.close(4000, 'zombie') } catch { } return }
                            ctrl.acked = false
                            send(1, ctrl.seq)
                        }
                        ctrl.hb = setTimeout(() => { beat(); ctrl.hb = setInterval(beat, every) }, Math.floor(every * Math.random()))
                        if (ctrl.sessionId) send(6, { token, session_id: ctrl.sessionId, seq: ctrl.seq })
                        else {
                            send(2, {
                                token, intents: intents(),
                                properties: { os: process.platform, browser: 'kaguya', device: 'kaguya' },
                                presence: { status: 'online', afk: false, activities: [{ name: cfg().status || `${prefix() || ''}menu | ${global.namebot || 'Bot'}`, type: 0 }] }
                            })
                        }
                        break
                    }
                    case 11: ctrl.acked = true; break
                    case 1: send(1, ctrl.seq); break
                    case 7: try { ws.close(4000, 'reconnect') } catch { } break
                    case 9:
                        if (!p.d) { ctrl.sessionId = null; ctrl.seq = null; ctrl.resumeUrl = null }
                        setTimeout(() => { try { ws.close(4000, 'invalid session') } catch { } }, 1000 + Math.random() * 4000)
                        break
                    case 0:
                        if (p.t === 'READY') {
                            ctrl.sessionId = p.d.session_id
                            ctrl.resumeUrl = p.d.resume_gateway_url || null
                            ctrl.ready = true
                            resolveReady(true)
                        } else if (p.t === 'RESUMED') {
                            ctrl.ready = true
                        }
                        try {
                            Promise.resolve(dispatch(p.t, p.d)).catch(e => say('error', `dispatch ${p.t}: ${e.message}`))
                        } catch (e) { say('error', `dispatch ${p.t}: ${e.message}`) }
                        break
                }
            })
            ws.addEventListener('close', (ev) => finish(ev.code, ev.reason))
            ws.addEventListener('error', () => {  })
        })
    }

    const stopCtl = () => { ctrl.stopped = true; try { voice.destroyAll() } catch { }; stopHeartbeat(); try { ctrl.ws?.close(1000, 'bye') } catch { } resolveReady(false) }

    connect()
    const ok = await Promise.race([readyP, sleep(30_000).then(() => 'timeout')])
    if (ctrl.fatal) { stopCtl(); throw new Error('Gateway Discord ditolak. Cek token dan Privileged Gateway Intents di Developer Portal.') }
    if (ok === 'timeout') say('warn', 'Gateway belum READY setelah 30 detik, tetap mencoba di latar belakang...')

    registerSlash()
    say('ok', `Bot ${me.username} terhubung`)

    return {
        sock, me,
        stop: stopCtl,
        get fatal() { return ctrl.fatal }
    }
}
