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

import path from 'path'
import { tmpdir } from 'os'
import crypto from 'crypto'
import fs from 'fs'
import ffmpeg from 'fluent-ffmpeg'
import { spawn } from 'child_process'
import { registerCleaner, saveDB, isLidJid, resolvePhone } from '../runtime.js'
import { primaryPrefix, wajibDaftarOn } from './plugin-loader.js'
import { getSharp } from './sticker-exif.js'
import { DEFAULT_FREE_COMMANDS, rpgNames } from './minigames-2.js'
import { cardReply } from './user-engagement.js'


const _toolsMedia = (() => {
    const tmpFile = (ext = '') => path.join(tmpdir(), `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${ext}`)
    const friendly = (message) => Object.assign(new Error(message), { friendly: true })

    async function obfuscateJs(code) {
        let JavaScriptObfuscator
        try {
            JavaScriptObfuscator = (await import('javascript-obfuscator')).default
        } catch {
            throw friendly('Modul javascript-obfuscator belum terpasang. Jalankan: npm i javascript-obfuscator')
        }

        return JavaScriptObfuscator.obfuscate(code, {
            compact: true,
            controlFlowFlattening: true,
            controlFlowFlatteningThreshold: 1,
            deadCodeInjection: true,
            deadCodeInjectionThreshold: 1,
            stringArray: true,
            stringArrayEncoding: ['base64'],
            stringArrayThreshold: 1
        }).getObfuscatedCode()
    }

    async function compressImageSmall(buffer) {
        const sharp = await getSharp()
        return sharp(buffer)
            .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
            .sharpen({ sigma: 1.2, m1: 1.0, m2: 1.4, x1: 1.0, y2: 2.4, y3: 3.2 })
            .jpeg({
                quality: 35,
                mozjpeg: true,
                chromaSubsampling: '4:2:0',
                optimiseScans: true,
                trellisQuantisation: true,
                overshootDeringing: true
            })
            .toBuffer()
    }

    async function compressMedia(buffer, mimetype, mode = 'auto') {
        if (/image/.test(mimetype)) {
            let quality = 80
            if (mode === 'hd') quality = 95
            if (mode === 'ultra') quality = 40

            const sharp = await getSharp()
            const out = await sharp(buffer).jpeg({ quality, mozjpeg: true }).toBuffer()
            return { type: 'image', buffer: out, fileName: 'compressed.jpg', mimetype: 'image/jpeg' }
        }

        if (/video/.test(mimetype)) {
            const input = tmpFile('.mp4')
            const output = tmpFile('_compressed.mp4')
            fs.writeFileSync(input, buffer)

            let crf = 28
            let scale = '640:-2'
            if (mode === 'hd') { crf = 23; scale = '854:-2' }
            if (mode === 'ultra') { crf = 35; scale = '480:-2' }

            try {
                await new Promise((resolve, reject) => {
                    ffmpeg(input)
                        .outputOptions([
                            `-crf ${crf}`,
                            '-preset veryfast',
                            '-vcodec libx264',
                            '-acodec aac',
                            '-b:a 96k',
                            `-vf scale=${scale}`
                        ])
                        .save(output)
                        .on('end', resolve)
                        .on('error', reject)
                })
                return { type: 'video', buffer: fs.readFileSync(output), fileName: 'compressed.mp4', mimetype: 'video/mp4' }
            } finally {
                for (const file of [input, output]) {
                    try { fs.unlinkSync(file) } catch {}
                }
            }
        }

        throw friendly('Format tidak didukung')
    }

    function runFfmpegPcm(input) {
        return new Promise((resolve, reject) => {
            const proc = spawn('ffmpeg', [
                '-hide_banner', '-loglevel', 'error', '-i', input,
                '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', 'pipe:1'
            ], { stdio: ['ignore', 'pipe', 'pipe'] })

            const chunks = []
            const errors = []
            proc.stdout.on('data', chunk => chunks.push(chunk))
            proc.stderr.on('data', chunk => errors.push(chunk))
            proc.on('error', reject)
            proc.on('close', code => {
                if (code !== 0) return reject(new Error(Buffer.concat(errors).toString().slice(-3000)))
                resolve(Buffer.concat(chunks))
            })
        })
    }

    function runFfmpegOpus(input, output) {
        return new Promise((resolve, reject) => {
            const proc = spawn('ffmpeg', [
                '-hide_banner', '-loglevel', 'error',
                '-i', input,
                '-vn', '-map_metadata', '-1',
                '-ac', '1', '-ar', '48000',
                '-c:a', 'libopus', '-b:a', '32k', '-vbr', 'on',
                '-application', 'voip',
                '-f', 'ogg', '-y', output
            ], { stdio: ['ignore', 'pipe', 'pipe'] })

            let stderr = ''
            proc.stderr.on('data', data => { stderr += data.toString() })
            proc.on('error', reject)
            proc.on('close', code => {
                if (code === 0) resolve()
                else reject(new Error(`FFmpeg keluar dengan code ${code}\n${stderr.slice(-3000)}`))
            })
        })
    }

    function generateWaveform(pcm, bars = 64) {
        const waveform = new Uint8Array(bars)
        const samples = pcm?.length ? Math.floor(pcm.length / 2) : 0
        if (samples <= 0) return waveform

        const samplesPerBar = Math.max(1, Math.floor(samples / bars))

        let maxAmplitude = 1
        for (let i = 0; i < samples; i++) {
            const value = Math.abs(pcm.readInt16LE(i * 2))
            if (value > maxAmplitude) maxAmplitude = value
        }

        for (let bar = 0; bar < bars; bar++) {
            const start = bar * samplesPerBar
            const end = Math.min(samples, start + samplesPerBar)

            let peak = 0
            let sum = 0
            let count = 0
            for (let i = start; i < end; i++) {
                const value = Math.abs(pcm.readInt16LE(i * 2))
                if (value > peak) peak = value
                sum += value
                count++
            }
            if (!count) continue

            const level = (sum / count) * 0.35 + peak * 0.65
            let normalized = (level / maxAmplitude) * 100
            normalized = Math.sqrt(Math.max(0, normalized) / 100) * 100
            waveform[bar] = Math.max(0, Math.min(100, Math.round(normalized)))
        }

        return waveform
    }

    async function buildVoiceNote(buffer, mimetype = '') {
        const input = tmpFile(mimetype.startsWith('video/') ? '.mp4' : '.audio')
        const opus = tmpFile('.opus')

        try {
            fs.writeFileSync(input, buffer)
            await runFfmpegOpus(input, opus)
            const pcm = await runFfmpegPcm(opus)
            return { audio: fs.readFileSync(opus), waveform: generateWaveform(pcm, 64) }
        } finally {
            for (const file of [input, opus]) {
                try { if (fs.existsSync(file)) fs.unlinkSync(file) } catch {}
            }
        }
    }

    async function sendPtv(sock, jid, buffer, quoted) {
        const { generateWAMessageContent } = await import('@whiskeysockets/baileys')
        const content = await generateWAMessageContent({ video: buffer }, { upload: sock.waUploadToServer })
        return sock.relayMessage(jid, { ptvMessage: content.videoMessage }, { quoted })
    }

    function buildStickerExif(metadata) {
        const json = Buffer.from(JSON.stringify(metadata), 'utf-8')
        const exif = Buffer.concat([
            Buffer.from([0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00]),
            Buffer.alloc(4),
            Buffer.from([0x16, 0x00, 0x00, 0x00]),
            json
        ])
        exif.writeUInt32LE(json.length, 14)
        return exif
    }

    function makeWebpChunk(type, data) {
        const sizeBuffer = Buffer.alloc(4)
        sizeBuffer.writeUInt32LE(data.length, 0)
        const padding = data.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0)
        return Buffer.concat([Buffer.from(type), sizeBuffer, data, padding])
    }

    function setWebpExif(webp, metadata) {
        if (webp.slice(0, 4).toString() !== 'RIFF' || webp.slice(8, 12).toString() !== 'WEBP') {
            throw friendly('File bukan WEBP valid.')
        }

        const chunks = []
        let offset = 12
        while (offset + 8 <= webp.length) {
            const type = webp.slice(offset, offset + 4).toString()
            const size = webp.readUInt32LE(offset + 4)
            const chunkEnd = offset + 8 + size + (size % 2)
            if (chunkEnd > webp.length) break
            if (type !== 'EXIF') chunks.push(webp.slice(offset, chunkEnd))
            offset = chunkEnd
        }

        const body = Buffer.concat([...chunks, makeWebpChunk('EXIF', buildStickerExif(metadata))])
        const header = Buffer.alloc(12)
        header.write('RIFF', 0)
        header.writeUInt32LE(body.length + 4, 4)
        header.write('WEBP', 8)
        return Buffer.concat([header, body])
    }

    async function sendPremiumSticker(sock, jid, stickerBuffer, { isAnimated = false, quoted } = {}) {
        const { generateWAMessageFromContent, prepareWAMessageMedia } = await import('@whiskeysockets/baileys')

        const metadata = {
            'sticker-pack-id': '2be7e369-b5ce-4706-a3d4-f78805a20328',
            'sticker-pack-name': 'OMAK',
            'sticker-pack-publisher': 'HAI',
            'accessibility-text': 'MR ALOC',
            'android-app-store-link': 'https://whatsapp.com',
            'ios-app-store-link': 'https://whatsapp.com/ios',
            emojis: ['🦸', '😴', '😌'],
            'is-from-sticker-maker': 0,
            'is-avatar-sticker': 1,
            'avatar-sticker-template-id': 'whatsapp',
            'is-ai-sticker': 1,
            'is-avatar-country-sticker': 1,
            'is-avatar-instant-sticker': 1,
            'sticker-maker-source-type': 4,
            'is-avatar-social-sticker': 1,
            'avatar-sticker-style': 'whatsapp',
            'avatar-sticker-revision-id': '2026',
            'is-from-user-created-pack': 1,
            'origin-pack-id': 'whatsapp',
            'is-text-sticker': 1,
            premium: 1
        }

        const media = await prepareWAMessageMedia(
            { sticker: setWebpExif(stickerBuffer, metadata) },
            { upload: sock.waUploadToServer }
        )

        const msg = await generateWAMessageFromContent(jid, {
            messageContextInfo: {
                limitSharingV2: {
                    sharingLimited: true,
                    trigger: 'CHAT_SETTING',
                    limitSharingSettingTimestamp: Date.now().toString(),
                    initiatedByMe: true
                }
            },
            stickerMessage: {
                ...media.stickerMessage,
                isAnimated: !!isAnimated,
                isAvatar: true,
                isAiSticker: true,
                isLottie: false
            }
        }, { quoted, userJid: sock.user.id })

        return sock.relayMessage(jid, msg.message, { messageId: msg.key.id })
    }

    return { obfuscateJs, compressImageSmall, compressMedia, buildVoiceNote, sendPtv, sendPremiumSticker }
})()

global.multiplier ??= 38
global.rpg ??= {
    emoticon(string) {
        string = string.toLowerCase();
        let emot = {
            level: '📊',
            limit: '🎫',
            health: '❤️',
            stamina: '🔋',
            exp: '',
            money: '💹',
            bank: '🏦',
            potion: '🥤',
            diamond: '💎',
            common: '📦',
            uncommon: '🛍️',
            mythic: '🎁',
            legendary: '🗃️',
            superior: '💼',
            pet: '🔖',
            trash: '🗑',
            armor: '🥼',
            sword: '⚔️',
            pickaxe: '⛏️',
            fishingrod: '🎣',
            wood: '🪵',
            rock: '🪨',
            string: '🕸️',
            horse: '🐴',
            cat: '🐱',
            dog: '🐶',
            fox: '🦊',
            petFood: '🍖',
            iron: '⛓️',
            gold: '🪙',
            emerald: '❇️',
            upgrader: '🧰',
        };
        let results = Object.keys(emot)
            .map((v) => [v, new RegExp(v, 'gi')])
            .filter((v) => v[1].test(string));
        if (!results.length) return '';
        else return emot[results[0][0]];
    },
};

function definePrototype(target, name, value) {
    if (Object.prototype.hasOwnProperty.call(target, name)) return
    Object.defineProperty(target, name, { value, writable: true, configurable: true, enumerable: false })
}
function getRandom() {
    if (Array.isArray(this) || this instanceof String) return this[Math.floor(Math.random() * this.length)]
    return Math.floor(Math.random() * this)
}
definePrototype(Array.prototype, 'getRandom', getRandom)
definePrototype(String.prototype, 'getRandom', getRandom)
definePrototype(Number.prototype, 'getRandom', getRandom)
definePrototype(Number.prototype, 'toTimeString', function toTimeString() {
    const seconds = Math.floor((this / 1000) % 60)
    const minutes = Math.floor((this / (60 * 1000)) % 60)
    const hours = Math.floor((this / (60 * 60 * 1000)) % 24)
    const days = Math.floor(this / (24 * 60 * 60 * 1000))
    return ((days ? `${days} hari ` : '') + (hours ? `${hours} jam ` : '') + (minutes ? `${minutes} menit ` : '') + (seconds ? `${seconds} detik` : '')).trim()
})

export const DEFAULT_LIMIT_FALLBACK = 20

// Sumber: global.features.defaultLimit (config.js).
export const defaultLimit = () => {
    const raw = global.features?.defaultLimit
    if (raw === null || raw === undefined || raw === '') return DEFAULT_LIMIT_FALLBACK
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_LIMIT_FALLBACK
}

export function makeDefaultUser(name) {
    return {
        name,
        exp: 0,
        money: 0,
        level: 1,
        limit: defaultLimit(),
        age: -1,
        regTime: -1,
        afk: -1,
        afkReason: '',
        warn: 0,
        role: 'Newbie',
        premium: false,
        premiumTime: 0,
        registered: false,
        banned: false,
        autolevelup: false,

        bibitapel: 0,
        bibitjeruk: 0,
        bibitdurian: 0,
        bibitmangga: 0,
        bibitpisang: 0,

        apel: 0,
        jeruk: 0,
        durian: 0,
        mangga: 0,
        pisang: 0,

        banteng: 0,
        harimau: 0,
        gajah: 0,
        kambing: 0,
        panda: 0,
        buaya: 0,
        kerbau: 0,
        sapi: 0,
        monyet: 0,
        babihutan: 0,
        babi: 0,
        ayam: 0,

        ikan: 0,
        lele: 0,
        nila: 0,
        bawal: 0,
        udang: 0,
        paus: 0,
        kepiting: 0,

        sword: 0,
        pickaxe: 0,
        axe: 0,
        fishingrod: 0,
        armor: 0,
        atm: 0,

        sworddurability: 0,
        pickaxedurability: 0,
        axedurability: 0,
        fishingroddurability: 0,
        armordurability: 0,
        fullatm: 0,

        potion: 0,
        string: 0,
        wood: 0,
        rock: 0,
        coal: 0,
        iron: 0,
        diamond: 0,
        emerald: 0,
        trash: 0,
        common: 0,
        uncommon: 0,
        mythic: 0,
        legendary: 0,

        ayambakar: 0,
        ayamgoreng: 0,
        oporayam: 0,
        gulaiayam: 0,
        steak: 0,
        rendang: 0,
        babipanggang: 0,
        ikanbakar: 0,
        lelebakar: 0,
        nilabakar: 0,
        bawalbakar: 0,
        udangbakar: 0,
        pausbakar: 0,
        kepitingbakar: 0,

        lastadventure: 0,
        lastbansos: 0,
        lastberburu: 0,
        lastdagang: 0,
        lastduel: 0,
        lastrampok: 0,
        lastmining: 0,
        lastnebang: 0,
        lastnguli: 0,
        lastclaim: 0,
        lastweekly: 0,
        lastmonthly: 0,
        lastenergy: 0,
        lastmulung: 0,
        lastngocok: 0,
        lastwarnet: 0,
        lastquest: 0,
        lastberkebon: 0,
        lastfishing: 0,
        lasthunt: 0,

        anggur: 0,
        bibitanggur: 0,
        tiketcoin: 0,
        botol: 0,
        kaleng: 0,
        kardus: 0,

        health: 100,
        maxhealth: 100,
        stamina: 100,
        mana: 50,
        energy: 100,

        gold: 0,
        bank: 0,

        horse: 0,
        horseexp: 0,

        bait: 0,
        fertilizer: 0,
    }

}

export function rpgStore() {
    const db = global.db
    if (!db.rpgData) db.rpgData = { users: {}, chats: {}, settings: {} }
    const s = db.rpgData
    s.users ||= {}
    s.chats ||= {}
    s.settings ||= {}
    s.simulator ||= {}
    return s
}

export function isRegisterFree(plugin, ...commands) {
    const free = new Set((Array.isArray(global.daftar?.bebas) ? global.daftar.bebas : DEFAULT_FREE_COMMANDS).map(v => String(v).toLowerCase()))
    if (commands.some(c => c && free.has(String(c).toLowerCase()))) return true
    const own = [].concat(plugin?.command || []).filter(c => typeof c === 'string')
    return own.some(c => free.has(c.toLowerCase()))
}

export async function isRegisteredUser(sock, m) {
    try {
        const id = await toPN(sock, m.sender)
        return rpgStore().users?.[id]?.registered === true
    } catch {
        return false
    }
}

export async function promptRegister(sock, m, ctx, prefix = primaryPrefix() || '.') {
    const text =
        `Kamu belum terdaftar.\n` +
        `Daftar dulu supaya datamu tersimpan, pilih salah satu:\n\n` +
        `• *Otomatis* — pakai nama WhatsApp-mu, umur diacak\n` +
        `• *Manual* — tentukan nama & umur sendiri`
    try {
        return await sock.sendButtons(ctx.jid || m.chat, {
            text,
            footer: global.namebot || 'Kaguya',
            buttons: [
                { type: 'reply', text: '⚡ Daftar Otomatis', id: `${prefix}daftar auto` },
                { type: 'reply', text: '✍️ Daftar Manual', id: `${prefix}daftar manual` }
            ]
        }, { quoted: m })
    } catch {
        return ctx.reply(`${text}\n\nKetik *${prefix}daftar auto* atau *${prefix}daftar nama,umur*`)
    }
}

registerCleaner('user-belum-daftar', () => {
    if (!wajibDaftarOn()) return
    const users = global.db?.rpgData?.users
    if (!users) return
    for (const [jid, u] of Object.entries(users)) if (!u?.registered) delete users[jid]
}, 'hard')

export function installDbShim() {
    const db = global.db
    if (!db || Object.prototype.hasOwnProperty.call(db, 'data')) return
    Object.defineProperty(db, 'data', { enumerable: false, configurable: true, get: rpgStore })
}

let lateSave = null
export function persist() {
    try { saveDB(global.db) } catch {}
    if (lateSave) return
    lateSave = setTimeout(() => {
        lateSave = null
        try { saveDB(global.db) } catch {}
    }, 60_000)
    lateSave.unref?.()
}

export async function toPN(sock, jid) {
    if (!jid) return jid
    const id = sock.decodeJid ? sock.decodeJid(jid) : jid
    if (!isLidJid(id)) return id
    const number = await resolvePhone(sock, id).catch(() => null)
    return number ? `${number}@s.whatsapp.net` : id
}

export async function wrapMessage(sock, m) {
    const pm = Object.create(m)
    pm.sender = await toPN(sock, m.sender)
    pm.mentionedJid = await Promise.all((m.mentionedJid || []).map(j => toPN(sock, j)))
    if (m.quoted) {
        const q = Object.create(m.quoted)
        q.sender = await toPN(sock, m.quoted.sender)
        pm.quoted = q
    }
    if (m.pushName && m.pushName !== 'Unknown') rpgNames.set(pm.sender, m.pushName)
    pm.edit = (text, key) => sock.sendMessage(pm.chat, { text: String(text ?? ''), edit: key?.key || key })
    return pm
}

export function makeConn(sock, pm) {
    const helpers = {
        reply: (jid, text, quoted, options = {}) => {
            const q = quoted?.key ? quoted : (jid === pm.chat ? pm : undefined)
            return cardReply(sock, jid, text, q, options)
        },
        getName: (jid) => {
            const id = sock.decodeJid ? sock.decodeJid(jid) : jid
            return rpgStore().users[id]?.name || rpgNames.get(id) || String(id || '').split('@')[0]
        },
        parseMention: (text = '') => [...String(text).matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net')
    }
    return new Proxy(sock, {
        get(target, prop) {
            const value = Reflect.get(target, prop, target)
            if (typeof value !== 'function' && Object.prototype.hasOwnProperty.call(helpers, prop)) return helpers[prop]
            return value
        }
    })
}

export function installShims(sock) {
    if (sock.__rpgShim) return
    sock.__rpgShim = true

    if (typeof sock.reply !== 'function') {
        sock.reply = (jid, text, quoted, options = {}) => {
            const q = quoted?.key ? quoted : undefined
            return cardReply(sock, jid, text, q, options)
        }
    }
    if (typeof sock.getName !== 'function') {
        sock.getName = (jid) => {
            const id = sock.decodeJid ? sock.decodeJid(jid) : jid
            return rpgStore().users[id]?.name || rpgNames.get(id) || String(id || '').split('@')[0]
        }
    }
    if (typeof sock.parseMention !== 'function') {
        sock.parseMention = (text = '') =>
            [...String(text).matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net')
    }
}

export function ensureBotJid(sock) {
    if (sock.user && !sock.user.jid) {
        sock.user.jid = sock.decodeJid ? sock.decodeJid(sock.user.id) : String(sock.user.id || '').replace(/:\d+@/, '@')
    }
}

export function ensureUser(pm) {
    const users = rpgStore().users
    const base = makeDefaultUser(pm.pushName && pm.pushName !== 'Unknown' ? pm.pushName : String(pm.sender).split('@')[0])
    let user = users[pm.sender]
    if (!user) {
        user = users[pm.sender] = base
    } else {
        for (const key in base) if (!(key in user)) user[key] = base[key]
    }
    for (const key in base) if (typeof base[key] === 'number' && !Number.isFinite(Number(user[key]))) user[key] = base[key]
    if (!Number.isFinite(Number(user.exp))) user.exp = 0
    if (!Number.isFinite(Number(user.limit))) user.limit = defaultLimit()
    if (!Number.isFinite(Number(user.money))) user.money = 0
    return user
}

export const { obfuscateJs, compressImageSmall, compressMedia, buildVoiceNote, sendPtv, sendPremiumSticker } = _toolsMedia
