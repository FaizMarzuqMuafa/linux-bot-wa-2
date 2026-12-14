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
import os from 'os'
import { spawn } from 'child_process'
import { Readable } from 'stream'
import { pipeline } from 'stream/promises'
import { EventEmitter } from 'events'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const cfg = () => global.discord?.music || {}

export class VoiceError extends Error {
    constructor(message, code) { super(message); this.name = 'VoiceError'; this.code = code }
}

async function loadDefaultLib() {
    let lib
    try { lib = await import('@discordjs/voice') } catch {
        throw new VoiceError('Paket voice belum terpasang. Jalankan: npm i @discordjs/voice @snazzah/davey', 'NO_LIB')
    }
    try { await import('@snazzah/davey') } catch {
        throw new VoiceError('Paket DAVE belum terpasang (wajib untuk voice Discord sejak Maret 2026). Jalankan: npm i @snazzah/davey', 'NO_DAVE')
    }
    return lib
}

async function ffmpegCandidates() {
    const list = []
    if (cfg().ffmpegPath) list.push(String(cfg().ffmpegPath))
    if (process.env.FFMPEG_PATH) list.push(process.env.FFMPEG_PATH)
    for (const rel of ['ffmpeg', 'bin/ffmpeg']) {
        const f = path.join(process.cwd(), rel)
        if (fs.existsSync(f) && fs.statSync(f).isFile()) list.push(f)
    }
    for (const name of ['ffmpeg-static', '@ffmpeg-installer/ffmpeg']) {
        try {
            const mod = await import(name)
            const p = typeof mod.default === 'string' ? mod.default : mod.default?.path || mod.path
            if (typeof p === 'string' && p) list.push(p)
        } catch {  }
    }
    list.push('ffmpeg')
    return [...new Set(list)]
}

const NO_FFMPEG = 'ffmpeg tidak ditemukan di server. Install dulu: VPS `apt install ffmpeg`, Termux `pkg install ffmpeg`, atau di panel upload file ffmpeg ke folder bot (atau isi global.discord.music.ffmpegPath), lalu restart bot.'

function trySpawn(bin, args, stdio) {
    return new Promise((resolve) => {
        const proc = spawn(bin, args, { stdio })
        proc.once('error', (error) => resolve({ error }))
        proc.once('spawn', () => resolve({ proc }))
    })
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
const cutUrl = (u) => String(u).replace(/[?#].*$/, '').slice(0, 120)

async function openSource(url) {
    if (!/^https?:\/\//i.test(url)) return { input: url, cleanup() { } }
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 30_000)
    let res
    try {
        res = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, redirect: 'follow', signal: ctl.signal })
    } catch (e) {
        throw new Error(`Gagal menghubungi sumber audio (${e?.name === 'AbortError' ? 'timeout' : (e?.cause?.code || e.message)})`)
    } finally { clearTimeout(timer) }
    if (!res.ok) { try { await res.body?.cancel() } catch { } throw new Error(`Sumber audio menolak permintaan (HTTP ${res.status})`) }
    const ct = String(res.headers.get('content-type') || '').toLowerCase()
    if (/text\/html|json|text\/plain|xml/.test(ct)) {
        try { await res.body?.cancel() } catch { }
        throw new Error('Link audio tidak valid (isinya halaman web, bukan file audio)')
    }
    const needSeek = /mp4|m4a|quicktime|matroska/.test(ct) || /\.(m4a|mp4|mov|mkv)$/i.test(new URL(res.url || url).pathname)
    if (needSeek) {
        const file = path.join(os.tmpdir(), `dmusic-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`)
        await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(file))
        return { input: file, cleanup() { fs.promises.unlink(file).catch(() => { }) } }
    }
    const body = Readable.fromWeb(res.body)
    body.on('error', () => { })
    return { input: 'pipe:0', body, cleanup() { try { body.destroy() } catch { } } }
}

export async function spawnOpusStream(url, candidates) {
    const src = await openSource(url)
    const args = [
        '-hide_banner', '-loglevel', 'error',
        '-i', src.input,
        '-vn', '-map', '0:a:0', '-c:a', 'libopus', '-b:a', '128k', '-ar', '48000', '-ac', '2',
        '-application', 'audio', '-f', 'ogg', 'pipe:1'
    ]
    const stdio = [src.body ? 'pipe' : 'ignore', 'pipe', 'pipe']
    let proc = null, lastErr = null
    for (const bin of candidates || await ffmpegCandidates()) {
        const r = await trySpawn(bin, args, stdio)
        if (r.proc) { proc = r.proc; break }
        lastErr = r.error
        if (!['ENOENT', 'EACCES', 'ENOEXEC', 'EPERM'].includes(r.error?.code)) break
    }
    if (!proc) {
        src.cleanup()
        throw new Error(lastErr && !['ENOENT', 'EACCES', 'ENOEXEC', 'EPERM'].includes(lastErr.code) ? lastErr.message : NO_FFMPEG)
    }

    let err = ''
    proc.stderr.on('data', d => { err = (err + d).slice(-800) })
    proc.on('error', (e) => { err = e.message; proc.stdout.destroy(new Error(err)) })
    if (src.body) {
        proc.stdin.on('error', () => { })
        src.body.on('error', () => { try { proc.stdin.destroy() } catch { } })
        src.body.pipe(proc.stdin)
    }
    const done = new Promise(res => proc.once('close', (code) => { src.cleanup(); res({ code, stderr: err.trim() }) }))
    return {
        stream: proc.stdout, done, stderr: () => err.trim(),
        kill: () => { try { proc.kill('SIGKILL') } catch { } src.cleanup() }
    }
}

export function createVoiceManager({ sendGateway, botId, loadLib = loadDefaultLib, spawnStream = spawnOpusStream, log = () => { } } = {}) {
    const events = new EventEmitter()
    const adapters = new Map()
    const userVoice = new Map()
    const sessions = new Map()
    let libPromise = null
    const getLib = () => (libPromise ||= loadLib().catch(e => { libPromise = null; throw e }))

    const adapterCreator = (guildId) => (methods) => {
        adapters.set(guildId, methods)
        return {
            sendPayload: (payload) => !!sendGateway(payload.op, payload.d),
            destroy: () => { adapters.delete(guildId) }
        }
    }

    function onGatewayEvent(t, d) {
        if (t === 'GUILD_CREATE') {
            const m = userVoice.get(String(d.id)) || new Map()
            for (const vs of d.voice_states || []) if (vs.channel_id) m.set(String(vs.user_id), String(vs.channel_id))
            userVoice.set(String(d.id), m)
        } else if (t === 'VOICE_STATE_UPDATE') {
            const gid = String(d.guild_id || '')
            if (!gid) return
            const m = userVoice.get(gid) || new Map()
            if (d.channel_id) m.set(String(d.user_id), String(d.channel_id)); else m.delete(String(d.user_id))
            userVoice.set(gid, m)
            if (String(d.user_id) === String(botId)) {
                adapters.get(gid)?.onVoiceStateUpdate(d)
                const s = sessions.get(gid)
                if (s && !d.channel_id && !s.leaving) {  destroySession(gid, 'kicked') }
            }
        } else if (t === 'VOICE_SERVER_UPDATE') {
            adapters.get(String(d.guild_id))?.onVoiceServerUpdate(d)
        }
    }

    const userChannel = (guildId, userId) => userVoice.get(String(guildId))?.get(String(userId)) || null

    function emit(type, s, extra = {}) { events.emit('event', { type, guildId: s.guildId, textJid: s.textJid, ...extra }) }

    function clearIdle(s) { if (s.idleTimer) { clearTimeout(s.idleTimer); s.idleTimer = null } }
    function armIdle(s) {
        clearIdle(s)
        const sec = Number(cfg().idleLeaveSec ?? 180)
        if (!sec) return
        s.idleTimer = setTimeout(() => { emit('idle-leave', s); destroySession(s.guildId, 'idle') }, sec * 1000)
        s.idleTimer.unref?.()
    }

    function killFfmpeg(s) { try { s.ff?.kill() } catch { } s.ff = null }

    function destroySession(guildId, reason = 'leave') {
        const s = sessions.get(guildId)
        if (!s) return false
        s.leaving = true
        clearIdle(s); killFfmpeg(s)
        sessions.delete(guildId)
        try { s.player?.stop(true) } catch { }
        try { if (s.connection.state?.status !== 'destroyed') s.connection.destroy() } catch { }
        events.emit('event', { type: 'closed', guildId, textJid: s.textJid, reason })
        return true
    }

    async function createSession(guildId, channelId, textJid) {
        const lib = await getLib()
        const { joinVoiceChannel, createAudioPlayer, entersState, VoiceConnectionStatus, AudioPlayerStatus, NoSubscriberBehavior } = lib
        const connection = joinVoiceChannel({ channelId, guildId, adapterCreator: adapterCreator(guildId), selfDeaf: true, selfMute: false })
        try {
            await entersState(connection, VoiceConnectionStatus.Ready, 30_000)
        } catch {
            try { connection.destroy() } catch { }
            throw new VoiceError('Gagal masuk voice channel (cek izin Connect & Speak untuk bot, dan pastikan paket @snazzah/davey terpasang).', 'JOIN_FAILED')
        }
        const player = createAudioPlayer({ behaviors: { noSubscriber: NoSubscriberBehavior.Pause } })
        connection.subscribe(player)
        const s = { guildId, channelId, connection, player, lib, queue: [], current: null, loop: 'off', textJid, idleTimer: null, ff: null, forceNext: false, leaving: false, paused: false, gotData: false }
        sessions.set(guildId, s)

        connection.on(VoiceConnectionStatus.Disconnected, async () => {
            try {
                await Promise.race([
                    entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
                    entersState(connection, VoiceConnectionStatus.Connecting, 5_000)
                ])
            } catch { destroySession(guildId, 'disconnected') }
        })
        connection.on(VoiceConnectionStatus.Destroyed, () => { if (sessions.get(guildId) === s) { sessions.delete(guildId); clearIdle(s); killFfmpeg(s) } })
        player.on(AudioPlayerStatus.Idle, () => onTrackEnd(s))
        player.on('error', (e) => { emit('error', s, { track: s.current, error: e.message }); s.forceNext = true })
        return s
    }

    async function startTrack(s, track) {
        const { createAudioResource, StreamType } = s.lib
        s.current = track
        clearIdle(s)
        try {
            const url = await track.resolve()
            if (!url) throw new Error('URL audio kosong')
            killFfmpeg(s)
            const ff = await spawnStream(url)
            s.ff = ff
            s.gotData = false
            ff.stream.once('data', () => { if (s.ff === ff) s.gotData = true })
            ff.stream.on('error', () => { })
            const resource = createAudioResource(ff.stream, { inputType: StreamType.OggOpus })
            s.player.play(resource)
            s.paused = false
            emit('start', s, { track })
        } catch (e) {
            emit('error', s, { track, error: e.message })
            s.current = null
            return playNext(s)
        }
    }

    function onTrackEnd(s) {
        if (s.leaving || sessions.get(s.guildId) !== s) return
        const finished = s.current
        const forced = s.forceNext
        s.forceNext = false
        if (finished && !s.gotData && !forced) {
            const ff = s.ff
            Promise.race([ff?.done, sleep(1500)]).then((info) => {
                const raw = (info?.stderr || ff?.stderr?.() || '').trim()
                const msg = raw ? raw.split('\n').slice(-2).join(' ').slice(0, 220) : 'ffmpeg tidak menghasilkan audio'
                console.error(`[ DISCORD VOICE ] gagal memutar "${finished.title}": ${msg}`)
                emit('error', s, { track: finished, error: msg })
            })
            s.ff = null
        } else killFfmpeg(s)
        s.current = null
        if (finished) {
            if (s.loop === 'track' && !forced) s.queue.unshift(finished)
            else if (s.loop === 'queue') s.queue.push(finished)
        }
        playNext(s)
    }

    function playNext(s) {
        if (s.leaving || sessions.get(s.guildId) !== s) return
        const next = s.queue.shift()
        if (!next) { emit('queue-end', s); armIdle(s); return }
        return startTrack(s, next)
    }

    async function enqueue(guildId, voiceChannelId, track, { textJid } = {}) {
        guildId = String(guildId)
        let s = sessions.get(guildId)
        if (s && s.channelId !== String(voiceChannelId)) {
            throw new VoiceError('Bot sedang memutar musik di voice channel lain. Masuk ke channel yang sama dengan bot.', 'OTHER_CHANNEL')
        }
        const max = Number(cfg().maxQueue ?? 50)
        if (s && s.queue.length >= max) throw new VoiceError(`Antrean penuh (maks ${max} lagu).`, 'QUEUE_FULL')
        if (!s) s = await createSession(guildId, String(voiceChannelId), textJid)
        if (textJid) s.textJid = textJid
        s.queue.push(track)
        const idle = !s.current
        if (idle) playNext(s)
        return { position: idle ? 0 : s.queue.length, started: idle }
    }

    const need = (guildId) => {
        const s = sessions.get(String(guildId))
        if (!s) throw new VoiceError('Bot tidak sedang memutar apa pun.', 'NO_SESSION')
        return s
    }

    function skip(guildId) { const s = need(guildId); const was = s.current; if (!was) return null; s.forceNext = true; try { s.player.stop(true) } catch { } return was }
    function stop(guildId) { const s = need(guildId); s.queue.length = 0; s.loop = 'off'; if (s.current) s.forceNext = true; try { s.player.stop(true) } catch { } return true }
    function pause(guildId) { const s = need(guildId); const ok = s.player.pause(); s.paused = true; return ok }
    function resume(guildId) { const s = need(guildId); const ok = s.player.unpause(); s.paused = false; return ok }
    function setLoop(guildId, mode) { const s = need(guildId); s.loop = mode; return mode }
    function shuffle(guildId) {
        const s = need(guildId)
        for (let i = s.queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[s.queue[i], s.queue[j]] = [s.queue[j], s.queue[i]] }
        return s.queue.length
    }
    function remove(guildId, index) {
        const s = need(guildId)
        if (!(index >= 1 && index <= s.queue.length)) throw new VoiceError('Nomor antrean tidak valid.', 'BAD_INDEX')
        return s.queue.splice(index - 1, 1)[0]
    }
    function leave(guildId) { need(guildId); return destroySession(String(guildId), 'leave') }
    function state(guildId) {
        const s = sessions.get(String(guildId))
        if (!s) return null
        return { channelId: s.channelId, current: s.current, queue: [...s.queue], loop: s.loop, paused: s.paused }
    }
    function destroyAll() { for (const id of [...sessions.keys()]) destroySession(id, 'shutdown') }

    return { events, onGatewayEvent, userChannel, enqueue, skip, stop, pause, resume, setLoop, shuffle, remove, leave, state, destroyAll, _sessions: sessions }
}
