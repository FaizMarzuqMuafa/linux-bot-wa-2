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

import { cuteContent } from '../../../security/access-control.js'
import { ADMIN_MASK, DEFAULT_UPLOAD_MB, MAX_CONTENT, PERM_SEND_MESSAGES, SNOWFLAKE, buttonsToComponents, buttonsToText, call, capMap, cfg, channelJid, downloadUrl, extOf, idOf, markupToComponents, resolveSource, safeName, splitForDiscord, userJid, waToDiscord } from './api-helpers.js'


export function createDiscordSock(token, helpers = {}) {
    const names = new Map()
    const avatars = new Map()
    const dmChannels = new Map()
    const channelGuild = new Map()
    const members = new Map()
    const roleCache = new Map()
    const guildCache = new Map()

    const api = (method, route, opts) => call(token, method, route, opts)

    const noteUser = (user, { guildId, member, channelId } = {}) => {
        if (!user?.id) return
        const id = String(user.id)
        names.set(id, member?.nick || user.global_name || user.username || id)
        if (user.avatar) avatars.set(id, user.avatar)
        if (guildId) {
            if (!members.has(guildId)) members.set(guildId, new Map())
            const g = members.get(guildId)
            const prev = g.get(id) || {}
            g.set(id, {
                roles: member?.roles || prev.roles || [],
                permissions: member?.permissions ?? prev.permissions ?? null
            })
            if (g.size > 1000) g.delete(g.keys().next().value)
        }
        if (channelId && !guildId) dmChannels.set(id, String(channelId))
        capMap(names, 8000); capMap(avatars, 8000); capMap(members, 300); capMap(dmChannels, 5000)
    }

    const channelOf = async (jid) => {
        const [raw, server] = String(jid || '').split('@')
        if (!raw) throw new Error('JID tujuan kosong')
        const id = raw.split(':')[0]
        if (server === 'discord') {
            if (dmChannels.has(id)) return dmChannels.get(id)
            const ch = await api('POST', '/users/@me/channels', { json: { recipient_id: id } })
            dmChannels.set(id, String(ch.id))
            return String(ch.id)
        }
        return id
    }

    const mentionMapOf = (content = {}) => {
        const jids = [...(content.mentions || []), ...(content.contextInfo?.mentionedJid || [])]
        const map = {}
        for (const j of jids) {
            if (!/@discord$/.test(j)) continue
            const id = idOf(j)
            map[id] = names.get(id) || 'user'
        }
        return map
    }

    const baseBody = async (jid, options = {}, content = {}, channel) => {
        const body = {}
        const q = options?.quoted
        const qid = q?.key?.id ?? q?.id
        const qchat = q?.chat || q?.key?.remoteJid
        if (qid && SNOWFLAKE.test(String(qid)) && qchat === jid) {
            body.message_reference = { message_id: String(qid), channel_id: channel, fail_if_not_exists: false }
        }
        const users = Object.keys(mentionMapOf(content))
        body.allowed_mentions = { parse: [], users: users.slice(0, 100), replied_user: false }
        if (!content.linkPreview) body.flags = 4
        return body
    }

    const wrap = (jid, r, message) => ({
        key: { remoteJid: jid, id: String(r?.id ?? ''), fromMe: true },
        message, messageTimestamp: r?.timestamp ? Math.floor(Date.parse(r.timestamp) / 1000) : Math.floor(Date.now() / 1000), status: 1
    })

    const componentsOf = (content) => {
        if (content._markup?.inline_keyboard) {
            const { components, leftover } = markupToComponents(content._markup)
            const lines = leftover.map(l => l.url ? `${l.text}: ${l.url}` : l.code ? `${l.text}: ${l.code}` : `▢ ${l.id || l.text}`)
            return { components: components.length ? components : null, extra: lines.join('\n') }
        }
        if (!Array.isArray(content.buttons) || !content.buttons.length) return { components: null, extra: '' }
        const { components, leftover } = buttonsToComponents(content.buttons)
        return { components: components.length ? components : null, extra: leftover.length ? buttonsToText(leftover) : '' }
    }

    async function postMessage(channel, body, files, buttons) {
        try {
            return await api('POST', `/channels/${channel}/messages`, { json: body, files })
        } catch (e) {
            if (body.components && e.status === 400) {
                console.log('[ DISCORD ] komponen ditolak, pakai daftar teks:', e.message)
                const { components, ...rest } = body
                const plain = buttonsToText(buttons || [])
                if (plain) rest.content = `${rest.content || ''}\n\n${plain}`.trim().slice(0, MAX_CONTENT)
                return api('POST', `/channels/${channel}/messages`, { json: rest, files })
            }
            throw e
        }
    }

    async function sendText(jid, text, options, content = {}) {
        const channel = await channelOf(jid)
        const { components, extra } = componentsOf(content)
        const hasButtons = (Array.isArray(content.buttons) && content.buttons.length) || !!content._markup
        const full = [String(text), extra, hasButtons && !content._footerDone ? content.footer : ''].filter(v => v && String(v).trim()).join('\n\n')
        let parts = splitForDiscord(waToDiscord(full, mentionMapOf(content))).filter(x => x.trim())
        if (!parts.length && components) parts = ['\u200b']
        if (!parts.length) return null
        let last = null
        for (const [i, part] of parts.entries()) {
            const body = await baseBody(jid, options, content, channel)
            body.content = part.slice(0, MAX_CONTENT)
            if (i > 0) delete body.message_reference
            const isLast = i === parts.length - 1
            if (components && isLast) body.components = components
            last = await postMessage(channel, body, undefined, content.buttons)
        }
        return last ? wrap(jid, last, { conversation: text }) : null
    }

    async function sendMedia(jid, src, options, content, { mimetype, fileName, caption, kind }) {
        const channel = await channelOf(jid)
        const fallbackName = safeName(fileName || `${kind}.${extOf(mimetype)}`)
        const s = await resolveSource(src, fallbackName)
        const limit = Number(cfg().maxUploadMB || DEFAULT_UPLOAD_MB) * 1024 * 1024
        const { components, extra } = componentsOf(content)

        let captionText = caption ? waToDiscord(String(caption), mentionMapOf(content)) : ''
        if (extra) captionText = [captionText, extra].filter(Boolean).join('\n\n')
        if ((content.buttons || content._markup) && content.footer) captionText = [captionText, content.footer].filter(Boolean).join('\n\n')
        let tail = null
        if (captionText.length > MAX_CONTENT) { tail = captionText; captionText = '' }

        const tooBig = async (why) => {
            console.log(`[ DISCORD ] media tidak diunggah (${why})`)
            if (s.kind === 'url') {
                const t = [caption ? waToDiscord(String(caption), mentionMapOf(content)) : '', s.url].filter(Boolean).join('\n')
                const body = await baseBody(jid, options, { ...content, linkPreview: true }, channel)
                body.content = t.slice(0, MAX_CONTENT)
                if (components) body.components = components
                return wrap(jid, await postMessage(channel, body, undefined, content.buttons), content)
            }
            const body = await baseBody(jid, options, content, channel)
            body.content = `⚠️ File terlalu besar untuk dikirim lewat Discord (${Math.ceil((s.buffer?.length || 0) / 1048576)} MB).`
            return wrap(jid, await postMessage(channel, body, undefined, content.buttons), content)
        }

        let buffer
        try {
            buffer = s.kind === 'url' ? await downloadUrl(s.url, limit) : s.buffer
        } catch (e) {
            if (e.tooLarge) return tooBig('melebihi batas')
            if (s.kind === 'url') return tooBig(e.message)
            throw e
        }
        if (buffer.length > limit) return tooBig('melebihi batas')

        const body = await baseBody(jid, options, content, channel)
        delete body.flags
        if (captionText) body.content = captionText
        if (components && !tail) body.components = components

        let r
        try {
            r = await postMessage(channel, body, [{ buffer, filename: safeName(s.filename || fallbackName), mimetype }], content.buttons)
        } catch (e) {
            if (e.status === 413 || e.code === 40005) return tooBig('ditolak Discord (413)')
            throw e
        }
        if (tail) await sendText(jid, tail, options, { ...content, _footerDone: true }).catch(() => null)
        return wrap(jid, r, content)
    }

    const sock = {
        platform: 'discord',
        user: { id: userJid('0'), name: 'Discord Bot', username: '' },
        ev: { on() { return this }, off() { return this }, once() { return this }, removeAllListeners() { return this } },
        signalRepository: { lidMapping: { getLIDForPN: async () => null, getPNForLID: async () => null } },
        dc: { api, names, avatars, dmChannels, channelGuild, members, noteUser, channelOf, roleCache, guildCache },

        decodeJid: (jid) => jid,
        getName: (jid) => names.get(idOf(jid)) || idOf(jid),
        end() {},
        logout: async () => {},

        async sendMessage(jid, content = {}, options = {}) {
            if (cfg().cuteText === true) cuteContent(content)
            return sock._send(jid, content, options)
        },

        async _send(jid, content = {}, options = {}) {
            if (!jid) throw new Error('JID tujuan kosong')

            if (content.react) {
                const key = content.react.key
                const emoji = content.react.text
                if (!emoji || !key?.id) return null
                try {
                    const channel = await channelOf(key.remoteJid || jid)
                    await api('PUT', `/channels/${channel}/messages/${key.id}/reactions/${encodeURIComponent(emoji)}/@me`)
                } catch {  }
                return null
            }

            if (content.delete) {
                const key = content.delete
                try {
                    const channel = await channelOf(key.remoteJid || jid)
                    await api('DELETE', `/channels/${channel}/messages/${key.id}`)
                } catch { }
                return null
            }

            if (content.edit) {
                const key = content.edit
                const text = content.text ?? content.caption ?? ''
                const channel = await channelOf(key.remoteJid || jid)
                const body = { content: waToDiscord(String(text), mentionMapOf(content)).slice(0, MAX_CONTENT) || '\u200b', allowed_mentions: { parse: [] } }
                try {
                    await api('PATCH', `/channels/${channel}/messages/${key.id}`, { json: body })
                } catch (e) {
                    if (e.status === 403 || e.code === 50005) throw new Error('Bot hanya bisa mengedit pesannya sendiri')
                    throw e
                }
                return { key }
            }

            let caption = content.caption
            let text = content.text
            const mimetype = content.mimetype
            const meta = { mimetype, fileName: content.fileName, caption }

            if (content.image) return sendMedia(jid, content.image, options, content, { ...meta, mimetype: mimetype || 'image/jpeg', kind: 'image' })
            if (content.video) return sendMedia(jid, content.video, options, content, { ...meta, mimetype: mimetype || 'video/mp4', kind: 'video' })
            if (content.audio) {
                const ptt = !!content.ptt
                return sendMedia(jid, content.audio, options, content, { ...meta, mimetype: mimetype || (ptt ? 'audio/ogg' : 'audio/mpeg'), kind: ptt ? 'voice' : 'audio' })
            }
            if (content.sticker) return sendMedia(jid, content.sticker, options, content, { mimetype: 'image/webp', fileName: 'sticker.webp', kind: 'sticker' })
            if (content.document) {
                return sendMedia(jid, content.document, options, content, { ...meta, mimetype: mimetype || 'application/octet-stream', fileName: content.fileName || 'file', kind: 'document' })
            }
            if (content.location) {
                const loc = content.location
                const lat = loc.degreesLatitude ?? loc.latitude
                const lng = loc.degreesLongitude ?? loc.longitude
                return sendText(jid, `📍 https://www.google.com/maps?q=${lat},${lng}`, options, { ...content, linkPreview: true })
            }

            if (text === undefined || text === null) text = caption
            if (text === undefined || text === null || text === '') {
                if ((Array.isArray(content.buttons) && content.buttons.length) || content._markup) text = ' '
                else {
                    console.log('[ DISCORD ] payload tidak didukung, dilewati:', Object.keys(content).join(','))
                    return null
                }
            }
            return sendText(jid, String(text), options, content)
        },

        async relayMessage() { throw new Error('relayMessage tidak didukung di Discord') },
        async waUploadToServer() { throw new Error('waUploadToServer tidak didukung di Discord') },
        async newsletterMetadata() { throw new Error('Saluran WhatsApp tidak ada di Discord') },
        async onWhatsApp() { return [] },
        async profilePictureUrl(jid) {
            const id = idOf(jid)
            if (!SNOWFLAKE.test(id)) throw new Error('not-authorized')
            const hash = avatars.get(id)
            if (hash) return `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=512`
            return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`
        },
        async updateProfilePicture() { throw new Error('Tidak didukung di Discord') },
        async presenceSubscribe() {},
        async readMessages() {},
        async sendPresenceUpdate(type, jid) {
            if (type === 'composing' || type === 'recording') {
                try { await api('POST', `/channels/${await channelOf(jid)}/typing`) } catch { }
            }
        },

        async sendButtons(jid, o = {}, relay = {}) {
            const body = [o.title, o.text || o.caption].filter(Boolean).join('\n\n') || ' '
            const media = o.image ? { image: o.image } : o.video ? { video: o.video } : null
            const rest = { buttons: o.buttons, footer: o.footer }
            return sock.sendMessage(jid, media ? { ...media, caption: body, ...rest } : { text: body, ...rest }, relay)
        },
        async sendButton(jid, source, text, quoted, options = {}) {
            return sock.sendButtons(jid, { text, footer: options.footer, title: options.title, buttons: options.buttons, ...(source ? { image: source } : {}) }, { quoted })
        },
        async sendButtonImage(jid, image, buttons = [], text = '', footer = '', mentions = [], quoted) {
            return sock.sendButtons(jid, { image, buttons, text, footer, mentions }, { quoted })
        },
        async sendRichResponse(jid, data = {}, options = {}) {
            const body = helpers.richToText ? helpers.richToText(data) : String(data?.text || data?.body || '')
            return sock.sendMessage(jid, { text: body || ' ' }, options)
        },
        async sendAIRich(jid, data = {}, options = {}) { return sock.sendRichResponse(jid, data, options) },
        async sendTable(jid, data = {}, options = {}) { return sock.sendRichResponse(jid, data, options) },
        async sendFomo(jid, o = {}, options = {}) { return sock.sendRichResponse(jid, o, options) },

        async groupMetadata(jid) {
            const channelId = idOf(jid)
            const ch = await api('GET', `/channels/${channelId}`)
            const guildId = String(ch.guild_id || channelGuild.get(channelId) || '')
            if (!guildId) throw new Error('Channel ini bukan channel server (tidak ada metadata grup)')
            channelGuild.set(channelId, guildId)

            let guild = guildCache.get(guildId)
            if (!guild || Date.now() - guild.at > 60_000) {
                const g = await api('GET', `/guilds/${guildId}`, { query: { with_counts: true } })
                guild = { at: Date.now(), g }
                guildCache.set(guildId, guild)
                capMap(guildCache, 200)
            }
            const rolePerms = new Map((guild.g.roles || []).map(r => [String(r.id), BigInt(r.permissions || 0)]))
            const ownerId = String(guild.g.owner_id || '')

            const participants = []
            const seenIds = new Set()
            const push = (id, admin) => {
                if (seenIds.has(id)) return
                seenIds.add(id)
                participants.push({ id: userJid(id), admin: admin ? (id === ownerId ? 'superadmin' : 'admin') : null })
            }
            if (ownerId) push(ownerId, true)
            for (const [id, info] of members.get(guildId) || []) {
                let perms = 0n
                if (info.permissions != null) { try { perms = BigInt(info.permissions) } catch { perms = 0n } }
                for (const rid of info.roles || []) perms |= rolePerms.get(String(rid)) || 0n
                push(id, id === ownerId || (perms & ADMIN_MASK) !== 0n)
            }
            return {
                id: jid, subject: ch.name || guild.g.name || '', desc: ch.topic || guild.g.description || '',
                owner: ownerId ? userJid(ownerId) : undefined,
                size: guild.g.approximate_member_count ?? participants.length,
                participants, guildId, guildName: guild.g.name
            }
        },

        async groupParticipantsUpdate(jid, ids = [], action) {
            const channelId = idOf(jid)
            let guildId = channelGuild.get(channelId)
            if (!guildId) {
                const ch = await api('GET', `/channels/${channelId}`)
                guildId = String(ch.guild_id || '')
                channelGuild.set(channelId, guildId)
            }
            const out = []
            for (const target of ids) {
                const uid = idOf(target)
                try {
                    if (action === 'remove') {
                        await api('DELETE', `/guilds/${guildId}/members/${uid}`)
                        out.push({ status: '200', jid: target })
                    } else {
                        out.push({ status: '403', jid: target, error: 'Promote/demote memakai role server di Discord' })
                    }
                } catch (e) {
                    out.push({ status: String(e.status || 500), jid: target, error: e.message })
                }
            }
            return out
        },

        async groupSettingUpdate(jid, setting) {
            const channelId = idOf(jid)
            let guildId = channelGuild.get(channelId)
            if (!guildId) {
                const ch = await api('GET', `/channels/${channelId}`)
                guildId = String(ch.guild_id || '')
                channelGuild.set(channelId, guildId)
            }
            if (setting === 'announcement' || setting === 'not_announcement') {
                return api('PUT', `/channels/${channelId}/permissions/${guildId}`, {
                    json: { type: 0, allow: '0', deny: setting === 'announcement' ? String(PERM_SEND_MESSAGES) : '0' }
                })
            }
            throw new Error(`Pengaturan grup "${setting}" tidak didukung di Discord`)
        },
        groupUpdateSubject: (jid, name) => api('PATCH', `/channels/${idOf(jid)}`, { json: { name: String(name).slice(0, 100) } }),
        groupUpdateDescription: (jid, topic) => api('PATCH', `/channels/${idOf(jid)}`, { json: { topic: String(topic).slice(0, 1024) } }),
        async groupLeave(jid) {
            const channelId = idOf(jid)
            let guildId = channelGuild.get(channelId)
            if (!guildId) guildId = String((await api('GET', `/channels/${channelId}`)).guild_id || '')
            return api('DELETE', `/users/@me/guilds/${guildId}`)
        },
        async groupInviteCode() { throw new Error('Kode undangan gaya WhatsApp tidak ada di Discord') },
        async groupRevokeInvite() { throw new Error('Tidak didukung di Discord') },
        async groupGetInviteInfo() { throw new Error('Tidak didukung di Discord') },
        async groupToggleEphemeral() { throw new Error('Tidak didukung di Discord') }
    }

    return sock
}

function mediaNodeOf(att) {
    const mime = String(att.content_type || '').split(';')[0].toLowerCase()
    const base = { mimetype: mime || 'application/octet-stream', fileLength: att.size, url: att.url, fileName: att.filename, width: att.width, height: att.height }
    if (mime.startsWith('image/')) return { mtype: 'imageMessage', node: { ...base } }
    if (mime.startsWith('video/')) return { mtype: 'videoMessage', node: { ...base, gifPlayback: false } }
    if (mime.startsWith('audio/')) return { mtype: 'audioMessage', node: { ...base, ptt: !!(att.waveform || att.duration_secs), seconds: att.duration_secs } }
    return { mtype: 'documentMessage', node: base }
}

function makeDownloader(url) {
    return async () => {
        const res = await fetch(url, { signal: AbortSignal.timeout(120_000) })
        if (!res.ok) throw new Error(`Gagal mengunduh file Discord (${res.status})`)
        return Buffer.from(await res.arrayBuffer())
    }
}

const cleanMentions = (text, botId) => {
    let t = String(text || '')
    t = t.replace(new RegExp(`^\\s*<@!?${botId}>\\s*`), '')
    return t.replace(/<@!?(\d+)>/g, '@$1')
}

function buildQuoted(sock, ref, chat, guildId) {
    if (!ref || !ref.id) return null
    const from = ref.author
    if (from) sock.dc.noteUser(from, { guildId, member: ref.member })
    const att = (ref.attachments || [])[0]
    const media = att ? mediaNodeOf(att) : null
    const text = ref.content || ''
    const mtype = media?.mtype || 'extendedTextMessage'
    const node = media?.node || { text }
    const sender = from ? userJid(from.id) : chat
    const id = String(ref.id)
    const q = {
        id, chat, sender, mtype, msg: node, text, body: text,
        fromMe: !!from?.bot && String(from.id) === idOf(sock.user?.id),
        pushName: from ? sock.getName(userJid(from.id)) : 'Unknown',
        mimetype: node.mimetype, fileName: node.fileName,
        isMedia: !!node.mimetype,
        download: node.url ? makeDownloader(node.url) : null,
        key: { remoteJid: chat, id, participant: sender, fromMe: false },
        message: { [mtype]: node }
    }
    q.forwardable = { key: q.key, message: q.message }
    return q
}

export function buildMessage(sock, raw, { prefix = () => '.' } = {}) {
    if (!raw || !raw.author || raw.author.bot || raw.webhook_id) return null
    const botId = idOf(sock.user?.id)
    const from = raw.author
    const guildId = raw.guild_id ? String(raw.guild_id) : ''
    const isGroup = !!guildId
    const channelId = String(raw.channel_id)

    const sender = userJid(from.id)
    const chat = isGroup ? channelJid(channelId) : sender
    if (isGroup) sock.dc.channelGuild.set(channelId, guildId)
    sock.dc.noteUser(from, { guildId: guildId || undefined, member: raw.member, channelId: isGroup ? undefined : channelId })
    for (const u of raw.mentions || []) sock.dc.noteUser(u, { guildId: guildId || undefined, member: u.member })

    const att = (raw.attachments || [])[0]
    const media = att ? mediaNodeOf(att) : null
    const content = String(raw.content ?? '')
    let body = cleanMentions(content, botId)
    if (!media && !body && !raw._synthetic) return null

    const usedBotAsPrefix = new RegExp(`^\\s*<@!?${botId}>`).test(content)
    const mentionedJid = (raw.mentions || [])
        .filter((u, i) => !(usedBotAsPrefix && i === 0 && String(u.id) === botId))
        .map(u => userJid(u.id))

    const id = String(raw.id)
    const mtype = media?.mtype || 'extendedTextMessage'
    const node = media ? { ...media.node, caption: body } : { text: body }

    const m = {
        key: { remoteJid: chat, id, fromMe: false, participant: isGroup ? sender : undefined },
        id: raw._cbId || id, chat, sender, fromMe: false, isGroup, isNewsletter: false, isBaileys: false,
        pushName: sock.getName(sender), messageTimestamp: raw.timestamp ? Math.floor(Date.parse(raw.timestamp) / 1000) : Math.floor(Date.now() / 1000),
        platform: 'discord', username: from.username || '', guildId: guildId || undefined, channelId,
        message: { [mtype]: node },
        mtype, msg: node, body, text: body, mentionedJid,
        isMedia: !!node.mimetype,
        download: node.url ? makeDownloader(node.url) : null,
        quoted: buildQuoted(sock, raw.referenced_message, chat, guildId)
    }

    m.reply = (text, options = {}) => {
        const { thumbnail, title, description, sourceUrl, largerThumbnail, forward, ...content } = options
        if (Buffer.isBuffer(text)) return sock.sendMessage(m.chat, { document: text, ...content }, { quoted: m })
        return sock.sendMessage(m.chat, { text, ...content }, { quoted: m })
    }
    return m
}

export const FATAL_CLOSE = new Set([4004, 4010, 4011, 4012, 4013])

export async function openWebSocket(url) {
    if (typeof globalThis.WebSocket === 'function') return new globalThis.WebSocket(url)
    try {
        const mod = await import('ws')
        const WS = mod.default || mod.WebSocket
        return new WS(url)
    } catch {
        throw new Error('WebSocket tidak tersedia. Pakai Node.js 22+ atau jalankan: npm i ws')
    }
}
