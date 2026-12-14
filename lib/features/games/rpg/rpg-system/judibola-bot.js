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

import { ensureUser, rpgStore, wrapMessage } from '../../../../core/plugin-engine.js'
import { saveDB } from '../../../../core/runtime.js'
import { getMeta } from '../../../../platform/whatsapp/client.js'
import { addExpWithLevelCheck, database, saveSoon } from './rpg-core.js'
import { bankCfg, delay, ensureBankFields, fmt, game, hms, initRpgUser, isGuildLeaderOrOfficer, loadGenshin, msToTime, pickRandom, pushLog, randomNumber, readGapleGameData, readUnoGameData, rpgDb, rpgGuildDb, saveGuild, saveRpg, shuffle, todayKey, writeGapleGameData, writeUnoGameData } from './rpg-state.js'


const JB_CLUBS = ['Real Madrid', 'Manchester United', 'Inter Milan', 'Barcelona', 'Liverpool', 'Paris Saint-Germain', 'Chelsea', 'Juventus', 'Borussia Dortmund', 'Atletico Madrid', 'RB Leipzig', 'Porto', 'Arsenal', 'Shakhtar Donetsk', 'Red Bull Salzburg', 'AC Milan', 'Braga', 'PSV Eindhoven', 'Lazio', 'Red Star Belgrade', 'FC Copenhagen']
const JB_STAKE = 10, JB_PRIZE = 200, JB_DELAY = 25000
const jbRooms = () => (game().judibola ||= {})
const jbTimers = new Map()

async function jbFinish(sock, chat) {
    const room = jbRooms()[chat]
    if (!room || room.status !== 'running') return
    const count = { 1: 0, 2: 0 }
    Object.values(room.votes).forEach(v => { if (count[v] !== undefined) count[v]++ })
    const win = count[1] === count[2] ? String(1 + Math.floor(Math.random() * 2)) : (count[1] > count[2] ? '1' : '2')
    const club = room.clubs[win - 1]
    const winners = room.players.filter(p => room.votes[p.id] === win)
    for (const p of winners) { const u = ensureUser({ sender: p.id, pushName: p.name }); u.limit = (Number(u.limit) || 0) + JB_PRIZE }
    delete jbRooms()[chat]
    jbTimers.delete(chat)
    saveSoon()
    try { saveDB(global.db) } catch { }
    await sock.sendMessage(chat, {
        text: `⚽ Pertandingan selesai!\nPemenang: *${club}* (${count[1]} vs ${count[2]} suara)\n\nPemain yang memilih ${club}:\n${winners.map(w => `• ${w.name}`).join('\n')}\n\nSelamat! Masing-masing mendapat *${JB_PRIZE} limit*.`
    }).catch(() => {})
}

export async function judiBolaRun(A) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Perintah ini hanya bisa digunakan di grup.')
    const chat = m.chat
    const rooms = jbRooms()
    const room = rooms[chat]
    const sub = String(A.args[0] || 'help').toLowerCase()

    if (room?.status === 'running' && !jbTimers.has(chat)) {
        if (Date.now() >= (room.endAt || 0)) { await jbFinish(Bot, chat); return say('Pertandingan sebelumnya baru saja diselesaikan. Ketik ulang perintahmu.') }
        jbTimers.set(chat, setTimeout(() => jbFinish(Bot, chat), Math.max(1000, room.endAt - Date.now())))
    }

    switch (sub) {
        case 'help': case 'menu':
            return say(
                `*❏ JUDI BOLA⚽*\n\n` +
                `• ${P}judibola create (buat room)\n• ${P}judibola join (ikut, taruhan ${JB_STAKE} limit)\n• ${P}judibola player (daftar pemain)\n` +
                `• ${P}judibola mulai (mulai game)\n• ${P}judibola vote 1/2 (pilih klub)\n• ${P}judibola delete (hapus room, taruhan dikembalikan)\n\n` +
                `Tebak pemenang pertandingan, contoh: 1 Braga vs 2 Lazio.\nMinimal 2 pemain.\n\nTaruhan: ${JB_STAKE} Limit\nHadiah: ${JB_PRIZE} Limit`
            )

        case 'create':
            if (room) return say('Room sudah ada.')
            rooms[chat] = { status: 'open', owner: sender, players: [], clubs: [], votes: {} }
            return say(`Room berhasil dibuat. Pemain sekarang bisa bergabung dengan *${P}judibola join*.`)

        case 'join': {
            if (!room) return say(`Belum ada room. Ketik *${P}judibola create* untuk membuatnya.`)
            if (room.status !== 'open') return say('Game sudah dimulai. Tidak bisa bergabung sekarang.')
            if (room.players.some(p => p.id === sender)) return say('Anda sudah bergabung di room.')
            const u = A.botUser()
            const cost = (isOwner || global.features?.useLimit === false) ? 0 : JB_STAKE
            if ((Number(u.limit) || 0) < cost) return say(`❌ Limit tidak cukup. Taruhan ${JB_STAKE} limit.`)
            u.limit -= cost
            A.saveBot()
            room.players.push({ id: sender, name: A.pushname, paid: cost })
            return say(`Anda berhasil bergabung. Taruhan ${cost} limit terpasang. (${room.players.length} pemain)`)
        }

        case 'player':
            if (!room) return say(`Belum ada room. Ketik *${P}judibola create* untuk membuatnya.`)
            return say(`Pemain yang bergabung:\n${room.players.map(p => `• ${p.name} (@${p.id.split('@')[0]})`).join('\n') || '(belum ada)'}`)

        case 'mulai': {
            if (!room) return say(`Belum ada room. Ketik *${P}judibola create* untuk membuatnya.`)
            if (room.status !== 'open') return say('Game sudah dimulai.')
            if (room.players.length < 2) return say('Minimal 2 pemain untuk memulai game.')
            room.clubs = shuffle([...JB_CLUBS]).slice(0, 2)
            room.status = 'voting'
            return say(`Game dimulai! Pertandingan: *1 ${room.clubs[0]}* vs *2 ${room.clubs[1]}*.\nSilakan pilih dengan *${P}judibola vote 1* atau *${P}judibola vote 2*.`)
        }

        case 'vote': {
            if (!room) return say(`Belum ada room. Ketik *${P}judibola create* untuk membuatnya.`)
            if (room.status === 'open') return say(`Game belum dimulai. Ketik *${P}judibola mulai*.`)
            if (room.status === 'running') return say('Pertandingan sedang berjalan.')
            const v = String(A.args[1] || '')
            if (!['1', '2'].includes(v)) return say(`Pilihan tidak valid. Gunakan *${P}judibola vote 1* atau *2*.`)
            if (!room.players.some(p => p.id === sender)) return say('Anda belum bergabung dalam room.')
            room.votes[sender] = v
            await say(`Anda memilih klub nomor ${v} (${room.clubs[v - 1]}).`)
            if (Object.keys(room.votes).length === room.players.length) {
                room.status = 'running'
                room.endAt = Date.now() + JB_DELAY * 2
                await say('Semua pemain telah vote. Pertandingan akan segera dimulai...')
                setTimeout(() => Bot.sendMessage(chat, { text: 'Pertandingan telah dimulai. Mohon tunggu sampai pertandingan selesai...' }).catch(() => {}), JB_DELAY)
                jbTimers.set(chat, setTimeout(() => jbFinish(Bot, chat), JB_DELAY * 2))
            }
            return
        }

        case 'delete': {
            if (!room) return say('Belum ada room yang dibuat.')
            if (room.status === 'running') return say('Pertandingan sedang berjalan, tunggu sampai selesai.')
            if (room.owner !== sender && !isAdmins && !isOwner) return say('❌ Hanya pembuat room / admin yang bisa menghapus room.')
            for (const p of room.players) if (p.paid) { const u = ensureUser({ sender: p.id, pushName: p.name }); u.limit = (Number(u.limit) || 0) + p.paid }
            delete rooms[chat]
            A.saveBot()
            return say('Room telah dihapus. Taruhan dikembalikan ke semua pemain.')
        }

        default:
            return say(`Perintah tidak dikenal. Ketik *${P}judibola* untuk melihat daftar perintah.`)
    }
}

export async function tebakLeaderboardRun(A) {
    const top = Object.entries(rpgStore().users || {})
        .map(([jid, u]) => [jid, Number(u?.gameWins) || 0])
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
    if (!top.length) return A.reply('📊 Leaderboard masih kosong.')
    return A.reply('📊 *Leaderboard Tebak-Tebakan*\n\n' + top.map(([jid, n], i) => `${i + 1}. @${jid.split('@')[0]} - ${n} poin`).join('\n'))
}

const mentionsOf = (teks, sender) => String(teks).includes('@')
    ? [...String(teks).matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net')
    : [sender]

function makeBot(sock) {
    const overrides = {
        groupMetadata: async (jid) => {
            const meta = await getMeta(sock, jid).catch(() => null)
            if (!meta) return { id: jid, participants: [] }
            return { ...meta, participants: (meta.participants || []).map(p => ({ ...p, id: p.phoneNumber || p.id })) }
        },
        get user() {
            const u = sock.user || {}
            const jid = u.jid || (sock.decodeJid ? sock.decodeJid(u.id) : String(u.id || '').replace(/:\d+@/, '@'))
            return { ...u, jid }
        }
    }
    return new Proxy(sock, {
        get(target, prop) {
            if (prop in overrides) return overrides[prop]
            const v = Reflect.get(target, prop, target)
            return typeof v === 'function' ? v.bind(target) : v
        }
    })
}

export async function buildContext(sock, m, ctx) {
    const pm = await wrapMessage(sock, m)
    const sender = pm.sender
    const Bot = makeBot(sock)
    const prefix = ctx.prefix || '.'
    const args = String(ctx.text || '').trim().split(/ +/).filter(Boolean)
    const text = args.join(' ')

    const reply = async (teks, extra, more) => {
        const opts = [extra, more].find(v => v && typeof v === 'object' && Array.isArray(v.mentions))
        return sock.sendMessage(m.chat, {
            text: String(teks ?? ''),
            mentions: opts ? opts.mentions : mentionsOf(teks, sender)
        }, { quoted: pm })
    }

    const botname = global.namebot || 'Bot'
    return {
        Bot, m: pm, reply, text, args, sender, prefix, command: ctx.command,
        pushname: m.pushName && m.pushName !== 'Unknown' ? m.pushName : 'No Name',
        isOwner: !!ctx.isOwner,
        isAdmins: !!ctx.isAdmin,
        isBan: false,
        botname,
        xtele: global.linkSaluran || '',
        kaguya: `${prefix}${ctx.command}`,
        packname: global.stickerPack?.packname || botname,
        author: global.stickerPack?.author || global.ownername || 'Owner',
        XRO: async () => reply(global.mess?.owner || 'Fitur ini khusus owner.'),
        XRG: async () => reply(global.mess?.group || 'Fitur ini khusus grup.'),
        XRB: async () => {},
        XReaction: async () => {
            await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
        },
        botUser: () => ensureUser(pm),
        botStore: rpgStore,
        saveBot: () => { try { saveDB(global.db) } catch {} },
        giveExp: async (amount) => {
            const u = database.getUser(sender)
            if (!u) return null
            try { return await addExpWithLevelCheck(sock, pm, database, u, Number(amount) || 0) }
            catch { u.exp = (Number(u.exp) || 0) + (Number(amount) || 0); return null }
        },
        rpgDb, saveRpg, rpgGuildDb, saveGuild, initRpgUser, ensureBankFields, bankCfg, pushLog,
        todayKey, isGuildLeaderOrOfficer, readUnoGameData, writeUnoGameData,
        readGapleGameData, writeGapleGameData,
        fmt, hms, msToTime, pickRandom, randomNumber, shuffle, delay, loadGenshin
    }
}

export function rpgCmd(command, run, opts = {}) {
    const names = [].concat(command).map(String)

    const plugin = async (m, ctx) => {
        if (!ctx.command) return false
        const A = await buildContext(ctx.sock, m, ctx)
        try {
            return await run(A)
        } finally {
            saveSoon()
        }
    }

    plugin.command = names
    plugin.tags = [opts.tags || 'rpg']
    plugin.help = names
    plugin.description = opts.desc
    plugin.owner = !!opts.owner
    plugin.premium = !!opts.premium
    plugin.group = !!opts.group
    plugin.admin = !!opts.admin
    plugin.private = !!opts.private
    return plugin
}
