const pluginConfig = {
    name: ['hidetag'],
    alias: ['ht', 'h'],
    category: 'group',
    description: 'Hidetag dengan support reply pesan (teks/media) atau caption langsung',
    usage: '.ht [pesan] / reply pesan / kirim media dengan caption .ht [pesan]',
    example: '.ht atau reply pesan lalu .ht atau kirim foto+caption .ht pesan',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 30,
    energi: 0,
    isEnabled: true,
    isAdmin: true,
    isBotAdmin: false
}

const MEDIA_TYPES = [
    'imageMessage',
    'videoMessage',
    'stickerMessage',
    'audioMessage',
    'documentMessage'
]

async function sendMedia(sock, chat, type, media, caption, mentions, extra = {}, quotedToUse) {
    if (type === 'imageMessage') {
        return sock.sendMessage(chat, { image: media, caption, mentions }, { quoted: quotedToUse })
    }
    if (type === 'videoMessage') {
        return sock.sendMessage(chat, { video: media, caption, mentions }, { quoted: quotedToUse })
    }
    if (type === 'stickerMessage') {
        await sock.sendMessage(chat, { sticker: media, mentions }, { quoted: quotedToUse })
        if (caption) await sock.sendMessage(chat, { text: caption, mentions })
        return
    }
    if (type === 'audioMessage') {
        await sock.sendMessage(chat, {
            audio: media,
            mimetype: extra.mimetype,
            ptt: extra.ptt || false,
            mentions
        }, { quoted: quotedToUse })
        if (caption) await sock.sendMessage(chat, { text: caption, mentions })
        return
    }
    if (type === 'documentMessage') {
        await sock.sendMessage(chat, {
            document: media,
            mimetype: extra.mimetype,
            fileName: extra.fileName || 'file',
            mentions
        }, { quoted: quotedToUse })
        if (caption) await sock.sendMessage(chat, { text: caption, mentions })
        return
    }
}

/**
 * Ambil nested quoted dari m.quoted langsung.
 * m.quoted.key sudah punya stanzaId (id) dari serialize.
 * m.quoted.message adalah quotedMessage dari contextInfo pesan yang di-quote.
 * Tapi kita perlu quotedMessage dari DALAM m.quoted.message (nested).
 *
 * Karena serialize strip contextInfo, kita akses raw message lewat m.raw / msg.message.
 * Fallback: pakai m.quoted.key yang sudah ada — artinya quoted bot = M4 itu sendiri,
 * tapi dengan cara baca contextInfo dari m.quoted.message[type].contextInfo.
 */
function extractNestedQuoted(quoted, chat) {
    if (!quoted) return undefined

    // quoted.message adalah isi M4, tapi contextInfo di dalamnya
    // sudah ada (serialize tidak strip contextInfo dari quotedMessage itu sendiri,
    // hanya dari pesan utama). Cek apakah ada nested contextInfo di sini.
    const qMsg = quoted.message || {}
    const type = Object.keys(qMsg)[0]
    if (!type) return undefined

    const contextInfo = qMsg[type]?.contextInfo
    if (contextInfo?.quotedMessage && contextInfo?.stanzaId) {
        return {
            key: {
                remoteJid: chat,
                fromMe: false,
                id: contextInfo.stanzaId,
                participant: contextInfo.participant || ''
            },
            message: contextInfo.quotedMessage
        }
    }

    return undefined
}

async function handler(m, { sock }) {
    try {
        const groupMeta = m.groupMetadata
        const participants = groupMeta.participants || []
        const mentions = participants.flatMap(p => [p.id, p.jid].filter(Boolean))

        const quoted = m.quoted
        const text = m.fullArgs?.trim()

        // ===== REPLY MODE =====
        if (quoted) {
            const qMsg = quoted.message || {}
            const type = Object.keys(qMsg)[0]

            // Ambil nested quoted (M1) kalau M4 punya quoted sendiri
            const nestedQuoted = extractNestedQuoted(quoted, m.chat)
            console.log('nestedQuoted id:', nestedQuoted?.key?.id)
            console.log('quoted.key.id (M4):', quoted.key?.id)

            if (MEDIA_TYPES.includes(type)) {
                const media = await quoted.download()
                const ownCaption =
                    qMsg.imageMessage?.caption ||
                    qMsg.videoMessage?.caption ||
                    ''
                const caption = ownCaption || text || ''
                const audioMsg = qMsg.audioMessage || {}
                const docMsg = qMsg.documentMessage || {}

                return sendMedia(sock, m.chat, type, media, caption, mentions, {
                    mimetype: audioMsg.mimetype || docMsg.mimetype,
                    ptt: audioMsg.ptt,
                    fileName: docMsg.fileName
                }, nestedQuoted)
            }

            // Text / pesan lain
            const quotedText =
                quoted.body ||
                qMsg.conversation ||
                qMsg.extendedTextMessage?.text ||
                ''

            const finalText = text || quotedText

            if (!finalText) {
                return m.reply('❌ *Pesan kosong*')
            }

            return sock.sendMessage(m.chat, {
                text: finalText,
                mentions
            }, { quoted: nestedQuoted })
        }

        // ===== DIRECT MEDIA + CAPTION MODE =====
        const ownType =
            (m.isImage && 'imageMessage') ||
            (m.isVideo && 'videoMessage') ||
            (m.isSticker && 'stickerMessage') ||
            (m.isAudio && 'audioMessage') ||
            (m.isDocument && 'documentMessage') ||
            null

        if (ownType) {
            const media = await m.download()

            return sendMedia(sock, m.chat, ownType, media, text || '', mentions, {
                mimetype: m.mimetype,
                ptt: m.ptt,
                fileName: m.fileName
            }, undefined)
        }

        // ===== TEXT ONLY =====
        if (!text) {
            return m.reply(
                `╭─❖ *ʜɪᴅᴇᴛᴀɢ* ❖\n` +
                `┃\n` +
                `┃ 💕 Haii~ Cara pakainya:\n` +
                `┃\n` +
                `┃ ⭐ Reply pesan → \`${m.prefix}ht\`\n` +
                `┃ ⭐ Teks langsung → \`${m.prefix}ht <pesan>\`\n` +
                `┃ ⭐ Kirim media + caption → \`${m.prefix}ht <pesan>\`\n` +
                `┃\n` +
                `┃ 🌸 Support: teks, gambar, video,\n` +
                `┃    sticker, audio, dokumen~\n` +
                `╰─❖`
            )
        }

        await sock.sendMessage(m.chat, {
            text,
            mentions
        })

    } catch (err) {
        await m.reply(`❌ *ERROR*\n\n> ${err.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}