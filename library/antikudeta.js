import * as settingsModule from "../settings.js";
import * as fsModule from "fs";
import * as pathModule from "path";
import * as baileysModule from '@whiskeysockets/baileys';

import { resolveBaileys } from './baileysLoader.js';
'use strict'

settingsModule.default
const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const { areJidsSameUser } = resolveBaileys(baileysModule)

const file = path.join(process.cwd(), 'library', 'database', 'antikudeta.json')
if (!fs.existsSync(path.dirname(file))) fs.mkdirSync(path.dirname(file), { recursive: true })
if (!fs.existsSync(file)) fs.writeFileSync(file, '{}')

let data = {}
try {
    data = JSON.parse(fs.readFileSync(file, 'utf8')) || {}
} catch {
    data = {}
}

function sameUser(a, b) {
    if (!a || !b) return false
    if (a === b) return true
    try {
        return areJidsSameUser(a, b)
    } catch {
        return false
    }
}

function ensure(groupId) {
    if (!groupId) throw new Error('groupId wajib diisi')
    if (!data[groupId] || typeof data[groupId] !== 'object') {
        data[groupId] = {
            active: false,
            protected: [],
            aliases: {},
            kudetaActors: []
        }
    }
    const cfg = data[groupId]
    if (!Array.isArray(cfg.protected)) cfg.protected = []
    if (!Array.isArray(cfg.kudetaActors)) cfg.kudetaActors = []
    if (!cfg.aliases || typeof cfg.aliases !== 'object' || Array.isArray(cfg.aliases)) cfg.aliases = {}
    if (typeof cfg.active !== 'boolean') cfg.active = false
    return cfg
}

function dedupe(list) {
    const out = []
    for (const item of Array.isArray(list) ? list : []) {
        if (!item) continue
        if (!out.some(existing => sameUser(existing, item))) out.push(item)
    }
    return out
}

function save() {
    fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

function removeUser(list, jid) {
    return (Array.isArray(list) ? list : []).filter(item => !sameUser(item, jid))
}

function isBotJid(sock, jid) {
    const botIds = [sock?.user?.id, sock?.user?.lid].filter(Boolean)
    return botIds.some(botId => sameUser(botId, jid))
}

function isAdminParticipant(participant) {
    return participant?.admin === 'admin' || participant?.admin === 'superadmin'
}

// Satu admin = satu entri di cfg.protected (id utama).
// Id lain milik admin yang sama (LID / nomor telepon) disimpan di cfg.aliases[idUtama]
// supaya event demote/remove yang datang dengan format id berbeda tetap terdeteksi.
function identitiesOf(participant) {
    return dedupe([participant?.id, participant?.lid, participant?.phoneNumber].filter(Boolean))
}

function entryIds(cfg, primary) {
    const extra = Array.isArray(cfg?.aliases?.[primary]) ? cfg.aliases[primary] : []
    return dedupe([primary, ...extra])
}

function isProtectedJid(cfg, jid) {
    if (!jid) return false
    const primaries = Array.isArray(cfg?.protected) ? cfg.protected : []
    return primaries.some(primary => entryIds(cfg, primary).some(id => sameUser(id, jid)))
}

function removeProtected(cfg, jid) {
    const kept = []
    const aliases = {}
    for (const primary of Array.isArray(cfg.protected) ? cfg.protected : []) {
        const ids = entryIds(cfg, primary)
        if (ids.some(id => sameUser(id, jid))) continue
        kept.push(primary)
        if (ids.length > 1) aliases[primary] = ids.slice(1)
    }
    cfg.protected = kept
    cfg.aliases = aliases
}

// Gabungkan semua id yang menunjuk orang yang sama menjadi satu entri.
// Data lama (satu admin tersimpan 2x: LID + nomor) ikut dirapikan.
function rebuildProtected(cfg, extraGroups = [], participants = []) {
    const findParticipant = ids => participants.find(p =>
        identitiesOf(p).some(pid => ids.some(id => sameUser(id, pid)))
    )
    const raw = [
        ...(Array.isArray(cfg.protected) ? cfg.protected : []).map(primary => entryIds(cfg, primary)),
        ...extraGroups
    ]

    const groups = []
    for (const ids of raw) {
        let merged = dedupe(ids)
        if (!merged.length) continue
        const participant = findParticipant(merged)
        if (participant) merged = dedupe([...merged, ...identitiesOf(participant)])

        const hits = []
        groups.forEach((group, index) => {
            if (group.some(a => merged.some(b => sameUser(a, b)))) hits.push(index)
        })
        if (hits.length) {
            merged = dedupe([...hits.flatMap(index => groups[index]), ...merged])
            const at = hits[0]
            for (let k = hits.length - 1; k >= 0; k--) groups.splice(hits[k], 1)
            groups.splice(at, 0, merged)
        } else {
            groups.push(merged)
        }
    }

    const blocked = Array.isArray(cfg.kudetaActors) ? cfg.kudetaActors : []
    const protectedIds = []
    const aliases = {}
    for (const group of groups) {
        if (blocked.some(actor => group.some(id => sameUser(actor, id)))) continue
        const participant = findParticipant(group)
        const primary = participant?.id && group.includes(participant.id) ? participant.id : group[0]
        protectedIds.push(primary)
        const others = group.filter(id => id !== primary)
        if (others.length) aliases[primary] = others
    }
    cfg.protected = protectedIds
    cfg.aliases = aliases
    return cfg
}

async function enable(conn, groupId) {
    const cfg = ensure(groupId)
    const metadata = await conn.groupMetadata(groupId)
    const participants = metadata?.participants || []
    const adminGroups = participants
        .filter(isAdminParticipant)
        .map(identitiesOf)
        .filter(ids => ids.length)

    cfg.active = true
    rebuildProtected(cfg, adminGroups, participants)
    save()
    return cfg
}

// Rapikan daftar protected admin memakai data grup terbaru (dipakai oleh "antikudeta list").
async function refresh(conn, groupId) {
    const cfg = ensure(groupId)
    let participants = []
    try {
        const metadata = await conn.groupMetadata(groupId)
        participants = metadata?.participants || []
    } catch (err) {
        console.warn('[ANTI KUDETA] Metadata grup tidak tersedia saat merapikan daftar:', err?.message || err)
    }
    const before = JSON.stringify([cfg.protected, cfg.aliases])
    rebuildProtected(cfg, [], participants)
    if (JSON.stringify([cfg.protected, cfg.aliases]) !== before) save()
    return cfg
}

function disable(groupId) {
    const cfg = ensure(groupId)
    cfg.active = false
    save()
    return cfg
}

function resetActors(groupId) {
    const cfg = ensure(groupId)
    cfg.kudetaActors = []
    save()
    return cfg
}

function list(groupId) {
    return ensure(groupId)
}

async function handleParticipantsUpdate(conn, update) {
    if (!update?.id || !Array.isArray(update?.participants)) return

    const cfg = data?.[update.id]
    if (!cfg?.active) return

    const action = String(update.action || '').toLowerCase()
    if (!['demote', 'remove', 'promote'].includes(action)) return

    const blockedActors = dedupe(cfg.kudetaActors)
    const targets = update.participants
        .map(p => typeof p === 'string' ? p : (p?.id || p?.phoneNumber || p?.lid))
        .filter(Boolean)

    const metadata = await conn.groupMetadata(update.id).catch(() => null)
    if (!metadata) return

    const botParticipant = (metadata.participants || []).find(p =>
        [p.id, p.lid, p.phoneNumber].filter(Boolean).some(id => isBotJid(conn, id))
    )
    const botIsAdmin = isAdminParticipant(botParticipant)
    if (!botIsAdmin) return

    const actor = update.author || update.actor || update.by || update.initiator
    const actorIsBot = actor ? isBotJid(conn, actor) : false

    if (action === 'demote') {
        const protectedTargets = targets.filter(jid =>
            isProtectedJid(cfg, jid) &&
            !blockedActors.some(id => sameUser(id, jid))
        )
        if (!protectedTargets.length) return
        if (actorIsBot) return

        for (const target of protectedTargets) {
            await conn.groupParticipantsUpdate(update.id, [target], 'promote').catch(err =>
                console.error('[ANTI KUDETA] Gagal mengembalikan protected admin:', err?.message || err)
            )
        }

        if (actor && !actorIsBot) {
            if (!blockedActors.some(id => sameUser(id, actor))) blockedActors.push(actor)
            cfg.kudetaActors = dedupe(blockedActors)
            removeProtected(cfg, actor)
            save()

            await new Promise(resolve => setTimeout(resolve, 800))
            await conn.groupParticipantsUpdate(update.id, [actor], 'demote').catch(err =>
                console.error('[ANTI KUDETA] Gagal mendemote pelaku:', err?.message || err)
            )
        } else {
            save()
            console.warn('[ANTI KUDETA] Demote terdeteksi tetapi actor tidak tersedia; target dipulihkan tanpa menghukum pelaku.')
        }

        await conn.sendMessage(update.id, {
            text:
                `🛡️ *ANTI KUDETA AKTIF*\n\n` +
                protectedTargets.map(jid => `✅ @${jid.split('@')[0]} dikembalikan menjadi admin.`).join('\n') +
                (actor && !actorIsBot ? `\n\n⛔ Pelaku @${actor.split('@')[0]} diturunkan dari admin dan diblokir dari auto-promote.` : ''),
            mentions: [...protectedTargets, ...(actor && !actorIsBot ? [actor] : [])]
        }).catch(() => {})
        return
    }

    if (action === 'promote') {
        const forbidden = targets.filter(jid =>
            blockedActors.some(id => sameUser(id, jid))
        )
        if (!forbidden.length || actorIsBot) return

        await new Promise(resolve => setTimeout(resolve, 500))
        await conn.groupParticipantsUpdate(update.id, forbidden, 'demote').catch(err =>
            console.error('[ANTI KUDETA] Gagal membatalkan promote pelaku:', err?.message || err)
        )
        await conn.sendMessage(update.id, {
            text:
                `🚫 *AUTO-PROMOTE DITOLAK*\n\n` +
                forbidden.map(jid => `@${jid.split('@')[0]} masih diblokir oleh sistem anti-kudeta.`).join('\n'),
            mentions: forbidden
        }).catch(() => {})
        return
    }

    if (action === 'remove') {
        const protectedTargets = targets.filter(jid =>
            isProtectedJid(cfg, jid) &&
            !blockedActors.some(id => sameUser(id, jid))
        )
        if (!protectedTargets.length || actorIsBot) return

        await conn.groupParticipantsUpdate(update.id, protectedTargets, 'add').catch(() => {})
        await new Promise(resolve => setTimeout(resolve, 1000))
        await conn.groupParticipantsUpdate(update.id, protectedTargets, 'promote').catch(() => {})
        return
    }
}

export default {
    data,
    file,
    ensure,
    save,
    enable,
    disable,
    resetActors,
    list,
    refresh,
    isProtectedJid,
    handleParticipantsUpdate,
    sameUser
}
