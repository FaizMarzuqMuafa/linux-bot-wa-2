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

import { bgRegister } from '../../board/board-meta.js'
import { database, ext, saveSoon } from './rpg-core.js'
import { delay, fmt, game, shuffle, todayKey } from './rpg-state.js'
import { gapleRun } from './crypto-gaple.js'


bgRegister({ key: 'gaple', label: 'Gaple', games: () => game().gaple, started: (g) => g.started, turnId: (g) => g.players[g.currentPlayer]?.id, kick: (A) => gapleRun(A, 'afk') })

const CLAN_EMBLEMS = ['🐉', '🦅', '🐺', '🦁', '🔥', '⚡', '🌙', '☀️', '💎', '🗡️']
const CG_MAX_MEMBERS = 50

export function clanShortId(name, existing) {
    const clean = String(name || '').replace(/[^a-zA-Z]/g, '').toUpperCase()
    let id = clean.length >= 3 ? clean.slice(0, 3) : clean.padEnd(3, 'X')
    if (!existing[id]) return id
    id = clean.slice(0, 4) || id
    if (!existing[id]) return id
    for (let i = 1; i <= 99; i++) {
        const attempt = clean.slice(0, 3) + i
        if (!existing[attempt]) return attempt
    }
    return clean.slice(0, 2) + Math.random().toString(36).slice(2, 5).toUpperCase()
}

const cgMemberId = (x) => (typeof x === 'string' ? x : x?.id)
const cgSetClanId = (jid, clanId) => { try { database.setUser(jid, { clanId }) } catch { } }

function cgNorm(c) {
    c.name ||= c.clan || c.id
    c.leader ||= c.owner
    c.members = (Array.isArray(c.members) ? c.members : []).map(cgMemberId).filter(Boolean)
    c.level = Number(c.level) || 1
    c.points = Number(c.points) || 0
    c.exp = Number(c.exp) || 0
    c.wins = Number(c.wins) || 0
    c.losses = Number(c.losses) || 0
    c.warLimit = Number(c.warLimit) || 5
    c.currentWarCount = Number(c.currentWarCount) || 0
    c.joinRequests = Array.isArray(c.joinRequests) ? c.joinRequests : []
    c.clanTasks ||= { description: 'Reach level 3', progress: 1, target: 3, reward: 300 }
    c.emblem ||= '🏰'
    c.description ||= 'Belum ada deskripsi'
    if (c.isOpen === undefined) c.isOpen = true
    return c
}

function cgMigrate() {
    const old = game().clangame
    if (!old?.clans || !Object.keys(old.clans).length) return
    const clans = ext().legacy.clans
    const idOf = {}
    for (const [key, c] of Object.entries(old.clans)) {
        const name = c.clan || key
        let found = Object.values(clans).find(x => String(x.name).toLowerCase() === String(name).toLowerCase())
        if (!found) {
            const id = clanShortId(name, clans)
            found = clans[id] = {
                id, name, emblem: CLAN_EMBLEMS[Math.floor(Math.random() * CLAN_EMBLEMS.length)],
                leader: c.owner, members: [], exp: 0, level: Number(c.level) || 1, wins: 0, losses: 0,
                createdAt: new Date(c.createdAt || Date.now()).toISOString(), description: 'Belum ada deskripsi', isOpen: true
            }
        }
        idOf[key] = found.id
        for (const f of ['points', 'warLimit', 'currentWarCount', 'missions', 'lastDailyMissionDate', 'lastWeeklyMissionDate', 'warDate', 'joinRequests', 'clanTasks']) {
            if (c[f] !== undefined && found[f] === undefined) found[f] = c[f]
        }
        found.members = [...new Set([...(found.members || []).map(cgMemberId), ...(c.members || []).map(cgMemberId)])].filter(Boolean)
        for (const jid of found.members) cgSetClanId(jid, found.id)
    }
    for (const t of Object.values(old.tournaments || {})) {
        t.participants = (t.participants || []).map(k => idOf[k] || k)
        for (const mt of t.matches || []) { mt.clan1 = idOf[mt.clan1] || mt.clan1; mt.clan2 = idOf[mt.clan2] || mt.clan2; mt.winner = idOf[mt.winner] || mt.winner }
        if (t.winner) t.winner = idOf[t.winner] || t.winner
    }
    delete old.clans
    saveSoon()
}

const cgStore = () => {
    cgMigrate()
    const g = game().clangame
    g.tournaments ||= {}
    if (g.current === undefined) g.current = null
    const clans = ext().legacy.clans
    for (const c of Object.values(clans)) cgNorm(c)
    return {
        clans,
        tournaments: g.tournaments,
        get current() { return g.current },
        set current(v) { g.current = v }
    }
}
const cgKey = (name) => String(name || '').trim().toLowerCase()
const cgFind = (s, name) => {
    const k = cgKey(name)
    if (!k) return undefined
    return Object.values(s.clans).find(c => cgKey(c.name) === k || cgKey(c.id) === k)
}
const cgOfMember = (s, jid) => Object.values(s.clans).find(c => c.members.includes(jid))
const cgOfOwner = (s, jid) => Object.values(s.clans).find(c => c.leader === jid)
const cgPower = (c) => c.level * c.members.length
const cgLevelCost = { 2: 100, 3: 200, 4: 400, 5: 800 }
const CG_MAX_LEVEL = 5

function cgSetMissions(c) {
    cgNorm(c)
    const day = String(todayKey())
    const week = String(Math.floor(Date.now() / (7 * 86400000)))
    c.missions ||= {}
    if (c.lastDailyMissionDate !== day || !c.missions.daily) {
        c.missions.daily = { description: 'Complete 3 battles', progress: 0, target: 3, reward: 50 }
        c.lastDailyMissionDate = day
    }
    if (c.lastWeeklyMissionDate !== week || !c.missions.weekly) {
        c.missions.weekly = { description: 'Recruit 5 new members', progress: 0, target: 5, reward: 200 }
        c.lastWeeklyMissionDate = week
    }
    if (c.warDate !== day) { c.warDate = day; c.currentWarCount = 0 }
}

function cgMission(c, type, n = 1) {
    cgSetMissions(c)
    const ms = c.missions[type]
    ms.progress += n
    if (ms.progress >= ms.target) {
        c.points = (c.points || 0) + ms.reward
        ms.progress = 0
        return `🎯 Misi ${type} selesai! Clan dapat +${ms.reward} poin.`
    }
    return ''
}

function cgCheckTask(c) {
    cgNorm(c)
    const t = c.clanTasks
    t.progress = c.level
    if (t.progress >= t.target) {
        c.points = (c.points || 0) + t.reward
        const msg = `📌 Task clan selesai! Clan dapat +${t.reward} poin.`
        c.clanTasks = { description: `Reach level ${t.target + 2}`, progress: c.level, target: t.target + 2, reward: t.reward + 300 }
        return msg
    }
    return ''
}

const cgNewClan = (s, name, owner) => {
    const id = clanShortId(name, s.clans)
    const c = cgNorm({
        id, name, emblem: CLAN_EMBLEMS[Math.floor(Math.random() * CLAN_EMBLEMS.length)],
        leader: owner, members: [owner], exp: 0, level: 1, wins: 0, losses: 0,
        createdAt: new Date().toISOString(), description: 'Belum ada deskripsi', isOpen: true,
        points: 0, warLimit: 5, currentWarCount: 0, joinRequests: []
    })
    cgSetMissions(c)
    s.clans[id] = c
    cgSetClanId(owner, id)
    return c
}

export async function clanGameRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Perintah clan hanya bisa digunakan di grup.')
    const s = cgStore()
    const text = String(A.text || '').trim()
    const mine = () => cgOfOwner(s, sender)
    const need = (c, what) => c || (say(`❌ Kamu tidak punya clan untuk ${what}. Buat dulu dengan *${P}clan-create <nama>*.`), null)
    const tag = (jid) => `@${String(jid).split('@')[0]}`

    switch (sub) {
        case 'create': {
            if (!text) return say(`Contoh: *${P}clan-create Naga Api*`)
            if (text.length > 20) return say('❌ Nama clan maksimal 20 karakter.')
            if (!/^[a-zA-Z0-9 _-]+$/.test(text)) return say('❌ Nama clan hanya boleh huruf, angka, spasi, _ dan -.')
            if (mine()) return say('❌ Kamu sudah punya clan.')
            if (cgOfMember(s, sender) || database.getUser(sender)?.clanId || database.getUser(sender)?.clan) return say('❌ Kamu masih tergabung di clan lain. Keluar dulu dengan *' + P + 'clan-leave*.')
            if (cgFind(s, text)) return say('❌ Nama clan itu sudah dipakai.')
            const c = cgNewClan(s, text, sender)
            return say(`*Hore, Clan berhasil dibuat!* 🛡️\n\nClan: *${c.name}* (ID: ${c.id})\nKetua: ${tag(sender)}\n\nUntuk bergabung: *${P}clan-join ${c.name}*`)
        }

        case 'join': {
            if (!text) return say(`Masukkan nama clan yang ingin kamu masuki.\nContoh: *${P}clan-join Naga Api*\nDaftar: *${P}clan-list*`)
            if (cgOfMember(s, sender) || database.getUser(sender)?.clanId || database.getUser(sender)?.clan) return say('❌ Kamu sudah tergabung di sebuah clan.')
            const c = cgFind(s, text)
            if (!c) return say('❌ Clan yang ingin kamu masuki tidak ditemukan.')
            if (c.members.length >= CG_MAX_MEMBERS) return say('❌ Clan itu sudah penuh.')
            if (c.joinRequests.some(r => r.id === sender)) return say('⏳ Permintaan bergabungmu masih menunggu persetujuan ketua.')
            c.joinRequests.push({ id: sender, chat: m.chat, at: Date.now() })
            return say(`📨 Permintaan bergabung dikirim ke clan *${c.name}*.\nTunggu persetujuan ketua (${tag(c.leader)}).`)
        }

        case 'approve': {
            const parts = A.args
            const last = String(parts[parts.length - 1] || '').toLowerCase()
            const sel = last === 'all' || /^\d+$/.test(last) ? last : ''
            const name = (sel ? parts.slice(0, -1) : parts).join(' ')
            const c = name ? cgFind(s, name) : mine()
            if (!c) return say(name ? '❌ Clan tidak ditemukan.' : `❌ Kamu tidak punya clan. Buat dulu dengan *${P}clan-create <nama>*.`)
            if (c.leader !== sender) return say('❌ Hanya ketua clan yang bisa menyetujui permintaan bergabung.')
            if (!c.joinRequests.length) return say('Tidak ada permintaan bergabung yang menunggu persetujuan.')
            const accept = (r) => {
                if (cgOfMember(s, r.id) || c.members.length >= CG_MAX_MEMBERS) return false
                c.members.push(r.id)
                cgSetClanId(r.id, c.id)
                return true
            }
            if (sel === 'all') {
                const list = c.joinRequests.splice(0)
                const done = list.map(r => ({ r, ok: accept(r) }))
                const note = cgMission(c, 'weekly', done.filter(x => x.ok).length)
                return say(done.map(x => x.ok ? `✅ Permintaan ${tag(x.r.id)} disetujui.` : `⚠️ ${tag(x.r.id)} tidak bisa masuk (sudah di clan lain / clan penuh).`).join('\n') + (note ? `\n\n${note}` : ''))
            }
            if (sel) {
                const i = parseInt(sel, 10) - 1
                if (i < 0 || i >= c.joinRequests.length) return say('❌ Nomor permintaan tidak valid.')
                const [r] = c.joinRequests.splice(i, 1)
                if (!accept(r)) return say(`⚠️ ${tag(r.id)} tidak bisa masuk (sudah di clan lain / clan penuh).`)
                const note = cgMission(c, 'weekly', 1)
                return say(`✅ Permintaan ${tag(r.id)} disetujui.` + (note ? `\n\n${note}` : ''))
            }
            return say(
                `*Daftar Permintaan Bergabung — ${c.name}:*\n` +
                c.joinRequests.map((r, i) => `${i + 1}. ${tag(r.id)}`).join('\n') +
                `\n\nSetujui satu: *${P}clan-approve <nomor>*\nSetujui semua: *${P}clan-approve all*`
            )
        }

        case 'war': {
            const c = need(mine(), 'memulai war')
            if (!c) return
            cgSetMissions(c)
            if (c.currentWarCount >= c.warLimit) return say(`❌ Limit war harian clanmu sudah habis (${c.currentWarCount}/${c.warLimit}).`)
            const foes = Object.values(s.clans).filter(x => x.id !== c.id)
            if (!foes.length) return say('❌ Belum ada clan lain untuk diajak war.')
            const foe = foes[Math.floor(Math.random() * foes.length)]
            cgSetMissions(foe)
            const pa = cgPower(c), pb = cgPower(foe)
            const win = pa >= pb ? c : foe
            const lose = win === c ? foe : c
            const bonus = Math.floor(Math.random() * 3) + 1
            win.level += 1
            win.wins += 1
            lose.losses += 1
            win.warLimit += bonus
            c.currentWarCount += 1
            foe.currentWarCount += 1
            const hist = ext().legacy.warHistory
            hist.push({ attacker: c.id, defender: foe.id, attackerScore: pa, defenderScore: pb, winner: win.id, endTime: Date.now() })
            if (hist.length > 300) hist.splice(0, hist.length - 300)
            const notes = [cgMission(c, 'daily', 1), cgMission(foe, 'daily', 1), cgCheckTask(win)].filter(Boolean)
            return say(
                `⚔️ *Hasil War*\n\n` +
                `${c.name} (power ${pa}) 🆚 ${foe.name} (power ${pb})\n\n` +
                `🏆 Pemenang: *${win.name}* (Level ${win.level})\n` +
                `💀 Kalah: *${lose.name}* (Level ${lose.level})\n` +
                `Hadiah: limit war *${win.name}* +${bonus}\n\n` +
                `War harian ${c.name}: ${c.currentWarCount}/${c.warLimit}` +
                (notes.length ? `\n\n${notes.join('\n')}` : '')
            )
        }

        case 'list': {
            const list = Object.values(s.clans).sort((a, b) => b.level - a.level || b.members.length - a.members.length)
            if (!list.length) return say(`Belum ada clan. Buat dengan *${P}clan-create <nama>*.`)
            return say(`*Daftar Clan:*\n\n` + list.map((c, i) => {
                cgSetMissions(c)
                return `${i + 1}. ${c.emblem} *${c.name}* (${c.id})\n   Level: ${c.level} | Member: ${c.members.length} | Poin: ${c.points || 0}\n   War harian: ${c.currentWarCount}/${c.warLimit} | W/L: ${c.wins}/${c.losses}`
            }).join('\n\n'))
        }

        case 'leave': {
            const c = cgOfMember(s, sender)
            if (!c) {
                if (database.getUser(sender)?.clanId) { cgSetClanId(sender, null); return say('🧹 Data clanmu yang rusak sudah dibersihkan.') }
                return say('❌ Kamu tidak tergabung di clan mana pun.')
            }
            if (c.leader === sender) return say(`❌ Ketua tidak bisa keluar. Hapus clan dengan *${P}clan-delete*.`)
            c.members = c.members.filter(x => x !== sender)
            cgSetClanId(sender, null)
            return say(`👋 Kamu telah keluar dari clan *${c.name}*.`)
        }

        case 'delete': {
            const c = need(mine(), 'dihapus')
            if (!c) return
            const t = s.current && s.tournaments[s.current]
            if (t && t.participants.includes(c.id) && t.status === 'pending') t.participants = t.participants.filter(k => k !== c.id)
            for (const jid of c.members) cgSetClanId(jid, null)
            delete s.clans[c.id]
            return say(`🗑️ Clan *${c.name}* telah dihapus.`)
        }

        case 'member': {
            const c = text ? cgFind(s, text) : (cgOfMember(s, sender) || null)
            if (!c) return say(text ? '❌ Clan yang kamu cari tidak ditemukan.' : `Sebutkan nama clan: *${P}clan-member <nama>*`)
            return say(`*Anggota Clan ${c.name}* (${c.members.length}):\n\n` + c.members.map((x, i) => `${i + 1}. ${tag(x)}${x === c.leader ? ' 👑' : ''}`).join('\n'))
        }

        case 'missions': {
            const c = need(cgOfMember(s, sender), 'melihat misi')
            if (!c) return
            cgSetMissions(c)
            const { daily, weekly } = c.missions
            return say(
                `*Misi Clan ${c.name}:*\n\n` +
                `📅 Harian: ${daily.description}\nProgres: ${daily.progress}/${daily.target}\nHadiah: ${daily.reward} poin\n\n` +
                `🗓️ Mingguan: ${weekly.description}\nProgres: ${weekly.progress}/${weekly.target}\nHadiah: ${weekly.reward} poin\n\n` +
                `Poin clan: ${c.points || 0}`
            )
        }

        case 'task': {
            const c = need(cgOfMember(s, sender), 'melihat task')
            if (!c) return
            const note = cgCheckTask(c)
            const t = c.clanTasks
            return say(`*Task Clan ${c.name}:*\n\nTask: ${t.description}\nProgres: ${Math.min(t.progress, t.target)}/${t.target}\nHadiah: ${t.reward} poin` + (note ? `\n\n${note}` : ''))
        }

        case 'upgrade': {
            const c = need(mine(), 'di-upgrade')
            if (!c) return
            const next = c.level + 1
            const cost = cgLevelCost[next]
            if (!cost) return say(`✅ Clanmu sudah level maksimal (${CG_MAX_LEVEL}) untuk upgrade manual.`)
            const u = A.botUser()
            if ((Number(u.money) || 0) < cost) return say(`❌ Uang tidak cukup. Butuh *${fmt(cost)}* untuk naik ke level ${next}, kamu punya *${fmt(u.money)}*.`)
            u.money -= cost
            c.level = next
            A.saveBot()
            const note = cgCheckTask(c)
            return say(`⬆️ Clan *${c.name}* naik ke level *${c.level}*!\nBiaya: ${fmt(cost)} | Sisa uang: ${fmt(u.money)}` + (note ? `\n\n${note}` : ''))
        }

        case 'tournament': return cgTournament(A, s, text, { tag, say, P })

        default:
            return say(`*🛡️ CLAN GAME*\n\n• ${P}clan-create <nama>\n• ${P}clan-join <nama>\n• ${P}clan-approve [all|nomor]\n• ${P}clan-war\n• ${P}clan-list\n• ${P}clan-leave\n• ${P}clan-delete\n• ${P}clan-member [nama]\n• ${P}clan-missions\n• ${P}clan-task\n• ${P}clan-upgrade\n• ${P}clan-tournament <create|join|start|status>`)
    }
}

async function cgTournament(A, s, text, { tag, say, P }) {
    const { m, sender, isOwner, isAdmins, Bot } = A
    const [action = '', ...rest] = text.split(/\s+/)
    const name = rest.join(' ').trim()
    const cur = () => s.current && s.tournaments[s.current]
    const nameOf = (k) => s.clans[k]?.name || k
    const staff = isOwner || isAdmins

    switch (action.toLowerCase()) {
        case 'create': {
            if (!staff) return say('❌ Hanya admin grup / owner bot yang bisa membuat turnamen.')
            if (!name) return say(`Contoh: *${P}clan-tournament create Piala Naga*`)
            if (cur()) return say('❌ Masih ada turnamen yang berjalan. Tunggu sampai selesai.')
            if (s.tournaments[name]) return say('❌ Turnamen dengan nama itu sudah ada.')
            s.tournaments[name] = { name, participants: [], status: 'pending', matches: [], createdAt: Date.now() }
            s.current = name
            return say(`🏆 Turnamen *${name}* berhasil dibuat!\nKetua clan daftar dengan *${P}clan-tournament join*.`)
        }

        case 'join': {
            const t = cur()
            if (!t) return say('❌ Tidak ada turnamen yang sedang dibuka.')
            if (t.status !== 'pending') return say('❌ Turnamen sudah dimulai, pendaftaran ditutup.')
            const c = cgOfOwner(s, sender)
            if (!c) return say('❌ Hanya ketua clan yang bisa mendaftarkan clannya.')
            if (t.participants.includes(c.id)) return say('❌ Clanmu sudah terdaftar di turnamen ini.')
            t.participants.push(c.id)
            return say(`✅ Clan *${c.name}* terdaftar di turnamen *${t.name}*. (${t.participants.length} peserta)`)
        }

        case 'start': {
            if (!staff) return say('❌ Hanya admin grup / owner bot yang bisa memulai turnamen.')
            const t = cur()
            if (!t) return say('❌ Tidak ada turnamen yang sedang dibuka.')
            if (t.status !== 'pending') return say('❌ Turnamen sudah dimulai atau selesai.')
            t.participants = t.participants.filter(k => s.clans[k])
            if (t.participants.length < 2) return say('❌ Minimal 2 clan untuk memulai turnamen.')

            let alive = shuffle([...t.participants])
            const lines = []
            let round = 1
            while (alive.length > 1) {
                const next = []
                for (let i = 0; i < alive.length; i += 2) {
                    if (!alive[i + 1]) { next.push(alive[i]); lines.push(`Ronde ${round}: *${nameOf(alive[i])}* lolos otomatis (bye).`); continue }
                    const a = s.clans[alive[i]], b = s.clans[alive[i + 1]]
                    const pa = cgPower(a), pb = cgPower(b)
                    const win = pa === pb ? (Math.random() < 0.5 ? alive[i] : alive[i + 1]) : (pa > pb ? alive[i] : alive[i + 1])
                    t.matches.push({ round, clan1: alive[i], clan2: alive[i + 1], winner: win, status: 'completed' })
                    next.push(win)
                    lines.push(`Ronde ${round}: *${a.name}* 🆚 *${b.name}* → 🏆 *${nameOf(win)}*`)
                }
                alive = next
                round++
            }
            const champ = s.clans[alive[0]]
            champ.points = (champ.points || 0) + 1000
            champ.level += 5
            champ.wins += 1
            cgCheckTask(champ)
            t.status = 'completed'
            t.winner = alive[0]
            s.current = null
            const chat = m.chat
            await say(`🏆 Turnamen *${t.name}* dimulai dengan ${t.participants.length} clan!`)
            ;(async () => {
                for (const l of lines) { await delay(5000); await Bot.sendMessage(chat, { text: l }).catch(() => {}) }
                await delay(5000)
                await Bot.sendMessage(chat, { text: `🎉 Turnamen *${t.name}* selesai!\nJuara: *${champ.name}* — dapat +1000 poin dan naik 5 level (sekarang level ${champ.level}).` }).catch(() => {})
            })()
            return
        }

        case 'status': {
            const t = cur()
            if (!t) return say('❌ Tidak ada turnamen yang sedang dibuka.')
            return say(
                `*Status Turnamen ${t.name}:*\n\nStatus: ${t.status}\nPeserta (${t.participants.length}): ${t.participants.map(nameOf).join(', ') || '-'}`
            )
        }

        default:
            return say(`Perintah turnamen tidak valid. Gunakan: *${P}clan-tournament create <nama> | join | start | status*`)
    }
}
