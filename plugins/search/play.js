const { vamxYtPlay } = require('../../src/lib/vamx')
const axios = require("axios")
const { fetchBuffer } = require("../../src/lib/functions")
const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = require("nakano")
const config = require("../../config")

const pluginConfig = {
    name: "play",
    alias: ["playaudio"],
    category: "search",
    description: "Putar musik dari YouTube (Faa API)",
    usage: ".play <query>",
    example: ".play Star T Rain",
    cooldown: 15,
    energi: 1,
    isEnabled: true
}

function formatDuration(ms) {
    const totalSec = Math.floor(ms / 1000)
    const min = Math.floor(totalSec / 60)
    const sec = totalSec % 60
    return `${min}:${sec.toString().padStart(2, "0")}`
}

async function handler(m, { sock }) {
    const query = m.text?.trim()

    if (!query) {
        return m.reply(
            `🎤 *𝑷𝑳𝑨𝒀 - Y O U T U B E*\n\n` +
            `> Contoh:\n` +
            `\`${m.prefix}play Star T Rain\``
        )
    }

    await m.react("🎧")

    try {
        // =========================
        // FETCH API (PRIMARY + FALLBACK)
        // =========================
        console.log('[Play] query:', query)
        let data, isFallback = false
        data = await vamxYtPlay(query)

        const raw = data?.result
        if (!raw) throw new Error('Hasil pencarian kosong')

        const res = isFallback
            ? {
                title: raw.title,
                author: raw.user,
                duration_timestamp: formatDuration(raw.duration),
                views: 0,
                mp3: raw.download_url,
                thumbnail: raw.thumbnail,
                url: raw.source_url
              }
            : raw

        const caption = `
╭━━━〔 🌟 ＩＴＳＵＫＩ ＭＤ 🌟 〕━━━⬣
┃ 🎤 𝑵𝒐𝒘 𝑷𝒍𝒂𝒚𝒊𝒏𝒈…
┃
┃ 🎶 𝑻𝒊𝒕𝒍𝒆 : ${res.title || query}
┃ 📺 𝑪𝒉𝒂𝒏𝒏𝒆𝒍 : ${res.author || 'Unknown'}
┃ ⏱ 𝑫𝒖𝒓𝒂𝒕𝒊𝒐𝒏 : ${res.duration_timestamp || '-'}${!isFallback ? `\n┃ 👁 𝑽𝒊𝒆𝒘𝒔 : ${Number(res.views || 0).toLocaleString()}` : ""}
┃
┃ 🌸 Enjoy the music ~
╰━━━━━━━━━━━━━━━━━━⬣
        `.trim()

        // =========================
        // PRELOAD AUDIO & THUMBNAIL
        // =========================
        const audioUrl = res?.mp3 || res?.download_url || res?.url_audio
        const thumbUrlRaw = res?.thumbnail || res?.image || res?.thumb
        if (!audioUrl) {
            throw new Error('URL audio tidak ditemukan dari hasil pencarian')
        }

        console.log('[Play] downloading audio:', audioUrl)
        const audioBuffer = await fetchBuffer(audioUrl, { timeout: 120000, maxContentLength: 50 * 1024 * 1024, maxBodyLength: 50 * 1024 * 1024 })
        console.log('[Play] audio ok:', audioBuffer?.length || 0)
        if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length < 1024) {
            throw new Error('Audio gagal diunduh (file kosong/terlalu kecil)')
        }

        let thumbBuf = null
        if (thumbUrlRaw) {
            try {
                thumbBuf = await fetchBuffer(thumbUrlRaw, { timeout: 20000 })
                console.log('[Play] thumb ok:', thumbBuf?.length || 0)
            } catch (e) {
                console.warn('[Play] thumb skip:', e.message)
                thumbBuf = null
            }
        }

        // =========================
        // PREPARE HEADER IMAGE
        // =========================
        let headerMedia = null
        if (thumbBuf && Buffer.isBuffer(thumbBuf) && thumbBuf.length > 1000) {
            try {
                const prep = prepareWAMessageMedia(
                    { image: thumbBuf },
                    { upload: sock.waUploadToServer }
                )
                headerMedia = await Promise.race([
                    prep,
                    new Promise((_, rej) => setTimeout(() => rej(new Error('prepareWAMessageMedia timeout')), 20000))
                ])
            } catch (e) {
                console.error("[Play] Media prep error:", e.message)
                headerMedia = null
            }
        }

        const previewUrl = res.url || res.videoUrl || res.link ||
            `https://youtube.com/results?search_query=${encodeURIComponent(query)}`

        const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'
        const saluranName = config.saluran?.name || config.bot?.name || 'Itsuki-Bot'
        const saluranLink = config.saluran?.link || 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'

        const buttons = [
            {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                    display_text: "▶️ Buka di YouTube",
                    url: previewUrl,
                    merchant_url: previewUrl
                })
            },
            {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                    display_text: `✨ Ikuti Saluran ${saluranName}`,
                    url: saluranLink,
                    merchant_url: saluranLink
                })
            }
        ]

        // =========================
        // KIRIM AUDIO DULU (prioritas hasil)
        // =========================
        await sock.sendMessage(
            m.chat,
            {
                audio: audioBuffer,
                mimetype: "audio/mpeg",
                ptt: false,
                fileName: `${(res.title || 'audio').replace(/[\\/:*?"<>|]/g, '')}.mp3`
            },
            { quoted: m }
        )

        // =========================
        // KIRIM INFO (interactive, best effort)
        // =========================
        try {
            const msg = generateWAMessageFromContent(m.chat, {
                viewOnceMessage: {
                    message: {
                        messageContextInfo: {
                            deviceListMetadata: {},
                            deviceListMetadataVersion: 2
                        },
                        interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                            body: proto.Message.InteractiveMessage.Body.fromObject({
                                text: caption
                            }),
                            footer: proto.Message.InteractiveMessage.Footer.fromObject({
                                text: `© ${config.bot?.name || 'Itsuki-Bot'} v${config.bot?.version || '1.0.0'}`
                            }),
                            header: proto.Message.InteractiveMessage.Header.fromObject({
                                hasMediaAttachment: !!headerMedia,
                                ...(headerMedia || {})
                            }),
                            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                                messageParamsJson: JSON.stringify({
                                    limited_time_offer: {
                                        text: res.title,
                                        url: previewUrl,
                                        copy_code: res.author,
                                        expiration_time: Date.now() * 999
                                    },
                                    bottom_sheet: {
                                        in_thread_buttons_energi: 2,
                                        divider_indices: [1, 2, 999],
                                        list_title: res.title,
                                        button_title: '🎵 Music Player'
                                    }
                                }),
                                buttons
                            }),
                            contextInfo: {
                                mentionedJid: [m.sender],
                                forwardingScore: 9999,
                                isForwarded: true,
                                forwardedNewsletterMessageInfo: {
                                    newsletterJid: saluranId,
                                    newsletterName: saluranName,
                                    serverMessageId: 127
                                }
                            }
                        })
                    }
                }
            }, { userJid: m.sender, quoted: m })

            await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })

        } catch (interactiveErr) {
            console.error("[Play] Interactive error:", interactiveErr.message)
            // fallback biasa
            try {
                if (thumbBuf) await sock.sendMessage(m.chat, { image: thumbBuf, caption }, { quoted: m })
                else await m.reply(caption)
            } catch (e) {
                console.error('[Play] Fallback caption error:', e.message)
            }
        }

        await m.react("✨")

} catch (err) {
        console.error("[Play Error]", err)
        await m.react("❌")

        const status = err.response?.status
        const msg = (status === 404 || status === 400)
            ? "Lagu tidak ditemukan. Coba pakai kata kunci lain (judul + artis lebih spesifik)."
            : err.message

        await m.reply(`❌ ERROR\n\n${msg}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}