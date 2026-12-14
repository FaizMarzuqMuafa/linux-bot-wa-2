const { generateWAMessageFromContent, proto } = require('nakano')
const config = require('../../config')

const pluginConfig = {
    name: 'base64',
    alias: ['b64', 'encodeb64', 'decodeb64'],
    category: 'utility',
    description: 'Encode teks ke base64 atau decode base64 ke teks (dengan button copy)',
    usage: '.base64 encode <teks> | .base64 decode <base64> | reply + .base64 encode/decode',
    example: '.base64 encode Itsuki',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const MAX_OUTPUT     = 3500
const MAX_COPY_BTN   = 8000  // limit aman buat param button WA

function isBase64(str) {
    const clean = String(str).replace(/\s+/g, '')
    if (!clean.length || clean.length % 4 !== 0) return false
    return /^[A-Za-z0-9+/]+={0,2}$/.test(clean)
}

function encodeBase64(teks) {
    return Buffer.from(String(teks), 'utf8').toString('base64')
}

function decodeBase64(b64) {
    return Buffer.from(String(b64).replace(/\s+/g, ''), 'base64').toString('utf8')
}

function truncate(str, max = MAX_OUTPUT) {
    const s = String(str)
    if (s.length <= max) return { text: s, truncated: false }
    return { text: s.slice(0, max) + '…', truncated: true }
}

async function handler(m, { sock }) {
    const args = (m.args || []).slice()
    const mode = (args[0] || '').toLowerCase()

    if (!['encode', 'decode', 'enc', 'dec', 'e', 'd'].includes(mode)) {
        return m.reply(
            `🔐 *ʙᴀsᴇ64 — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔐\n\n` +
            `> Encode teks ke base64 atau decode balik\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> \`${m.prefix}base64 encode <teks>\`\n` +
            `> \`${m.prefix}base64 decode <base64>\`\n` +
            `> reply pesan + \`${m.prefix}base64 encode\`\n` +
            `> reply pesan + \`${m.prefix}base64 decode\`\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}base64 encode Itsuki\`\n` +
            `> \`${m.prefix}base64 decode SG9zaGlubyBBaQ==\``
        )
    }

    const isEncode = ['encode', 'enc', 'e'].includes(mode)

    let teks = args.slice(1).join(' ').trim()

    if (!teks && (m.quoted?.text || m.quoted?.caption)) {
        teks = (m.quoted.text || m.quoted.caption || '').trim()
    }

    if (!teks) {
        return m.reply(
            `❌ *ᴛᴇᴋs ᴋᴏsᴏɴɢ*\n\n` +
            `> Kirim teks yang mau di-${isEncode ? 'encode' : 'decode'}~\n` +
            `> Contoh: \`${m.prefix}base64 ${mode} ${isEncode ? 'Itsuki' : 'SG9zaGlubyBBaQ=='}\``
        )
    }

    await m.react(isEncode ? '🔒' : '🔓')

    try {
        let hasil, label

        if (isEncode) {
            hasil = encodeBase64(teks)
            label = 'ᴇɴᴄᴏᴅᴇ'
        } else {
            if (!isBase64(teks)) {
                await m.react('❌')
                return m.reply(
                    `❌ *ʙᴜᴋᴀɴ ʙᴀsᴇ64 ᴠᴀʟɪᴅ*\n\n` +
                    `> Teks yang dikirim bukan base64~\n` +
                    `> _Ciri base64: huruf/angka/+/=, panjang kelipatan 4~_`
                )
            }
            hasil = decodeBase64(teks)
            if (!hasil || /[\uFFFD]/.test(hasil)) {
                await m.react('❌')
                return m.reply(
                    `❌ *ɢᴀɢᴀʟ ᴅᴇᴄᴏᴅᴇ*\n\n` +
                    `> Hasil decode bukan teks UTF-8 valid~\n` +
                    `> _Mungkin base64 ini isinya file binary (gambar, pdf, dll), bukan teks~_`
                )
            }
            label = 'ᴅᴇᴄᴏᴅᴇ'
        }

        const inPrev  = truncate(teks, 200)
        const outPrev = truncate(hasil, MAX_OUTPUT)

        const bodyText =
            `🔐 *ʙᴀsᴇ64 — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔐\n\n` +
            `╭┈┈⬡「 ${isEncode ? '🔒' : '🔓'} *${label}* 」\n` +
            `┃ ɪɴᴘᴜᴛ   : ${inPrev.text}\n` +
            `┃ ᴜᴋᴜʀᴀɴ  : ${teks.length.toLocaleString('id-ID')} char\n` +
            `╰┈┈⬡\n\n` +
            `╭┈┈⬡「 📤 *ʜᴀsɪʟ* 」\n` +
            `\`\`\`\n${outPrev.text}\n\`\`\`\n` +
            `╰┈┈⬡\n\n` +
            `> _${outPrev.truncated ? 'Output dipotong karena kepanjangan' : `Tekan tombol buat copy hasil ${isEncode ? 'encode' : 'decode'}`}~ 💕🌸_`

        // ── Button copy (kalau hasil nggak kepanjangan) ─────────────────────
        const canCopy = hasil.length <= MAX_COPY_BTN
        if (!canCopy) {
            await m.react('✅')
            return m.reply(bodyText)
        }

        try {
            const msg = generateWAMessageFromContent(m.chat, {
                viewOnceMessage: {
                    message: {
                        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                        interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                            body: proto.Message.InteractiveMessage.Body.fromObject({ text: bodyText }),
                            footer: proto.Message.InteractiveMessage.Footer.fromObject({
                                text: config.bot?.name || 'Itsuki'
                            }),
                            header: proto.Message.InteractiveMessage.Header.fromObject({
                                title: `🔐 Base64 ${isEncode ? 'Encode' : 'Decode'}`,
                                subtitle: `${hasil.length} karakter siap copy`,
                                hasMediaAttachment: false
                            }),
                            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                                buttons: [
                                    {
                                        name: 'cta_copy',
                                        buttonParamsJson: JSON.stringify({
                                            display_text: '📋 Copy Hasil',
                                            copy_code: hasil
                                        })
                                    }
                                ]
                            }),
                            contextInfo: {
                                mentionedJid: [m.sender],
                                forwardingScore: 9999,
                                isForwarded: true,
                                forwardedNewsletterMessageInfo: {
                                    newsletterJid: config.saluran?.id || '',
                                    newsletterName: config.saluran?.name || config.bot?.name || 'Itsuki',
                                    serverMessageId: 127
                                }
                            }
                        })
                    }
                }
            }, { userJid: m.sender, quoted: m })

            await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
            await m.react('✅')
            return

        } catch (e) {
            // fallback ke teks biasa kalau interactive gagal
            console.error('[base64] gagal kirim interactive:', e.message)
            await m.react('✅')
            return m.reply(bodyText)
        }

    } catch (e) {
        await m.react('💔')
        return m.reply(`💔 *ɢᴀɢᴀʟ*\n\n> _${e.message}_`)
    }
}

module.exports = { config: pluginConfig, handler }