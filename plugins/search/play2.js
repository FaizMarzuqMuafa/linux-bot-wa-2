const { vamxGet, vamxYtAudio } = require('../../src/lib/vamx')
const yts = require("yt-search")
const axios = require("axios")
const config = require("../../config")
const { fetchBuffer } = require("../../src/lib/functions")

const pluginConfig = {
    name: "play2",
    alias: ["playaudio2", "p2dl"],
    category: "search",
    description: "Putar musik dari YouTube (Faa API)",
    usage: ".play2 <query>",
    example: ".play2 komang",
    cooldown: 15,
    energi: 1,
    isEnabled: true
}

// Command unik untuk tombol (jangan pakai "putar-play2", sudah dipakai plugin lain)
const BTN_PREFIX = "p2dl "
const YT_URL = /^https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i

// Ambil ID tombol dari semua tipe balasan (termasuk interactiveButtons / native flow)
function getButtonId(m) {
    let id =
        m.message?.buttonsResponseMessage?.selectedButtonId ||
        m.message?.templateButtonReplyMessage?.selectedId ||
        m.message?.listResponseMessage?.singleSelectReply?.selectedRowId

    if (!id) {
        const nf = m.message?.interactiveResponseMessage?.nativeFlowResponseMessage
        if (nf?.paramsJson) {
            try { id = JSON.parse(nf.paramsJson).id } catch {}
        }
    }

    if (!id && m.text?.includes(BTN_PREFIX)) id = m.text

    return id
}

function getVideoId(url) {
    const match = url.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)
    return match ? match[1] : null
}

async function downloadAudio(url) {
    // 1. Primary: VamxAPI download YouTube
    try {
        const data = await vamxYtAudio(url)
        if (!data?.result?.mp3) throw new Error("Primary API kosong")
        return {
            audioUrl: data.result.mp3,
            title: data.result.title,
            thumbnail: data.result.thumbnail
        }
    } catch (primaryErr) {
        console.log("[Play2] VamxAPI gagal, fallback ke pencarian...", primaryErr.message)
    }

    // 2. Fallback: cari ulang lewat VamxAPI berdasarkan judul video
    const videoId = getVideoId(url)
    let query = url
    if (videoId) {
        const info = await yts({ videoId })
        query = info?.title || url
    }

    const found = await vamxGet('/api/v1/search/youtube', { q: query, limit: 1 })
    const item = found?.items?.[0]
    if (!item) throw new Error("Fallback API kosong")

    const data = await vamxYtAudio(item.url)
    if (!data?.result?.mp3) throw new Error("Fallback API kosong")
    return {
        audioUrl: data.result.mp3,
        title: data.result.title || item.title,
        thumbnail: data.result.thumbnail || item.thumbnail
    }
}

async function handler(m, { sock }) {
    const btnId = getButtonId(m)
    const rawText = m.text?.trim() || ""

    // ━━━ 1. Tombol "PUTAR" / pilihan list / link YouTube ━━━
    let url = null
    if (btnId && btnId.includes(BTN_PREFIX)) {
        url = btnId.split(BTN_PREFIX)[1]?.trim()
    } else if (YT_URL.test(rawText)) {
        url = rawText
    }

    if (url) {
        m.react("🎧")
        await m.reply("⏳ _Sedang mengunduh audio, tunggu sebentar ya..._")

        try {
            const { audioUrl, title } = await downloadAudio(url)
            const audioBuffer = await fetchBuffer(audioUrl)

            await sock.sendMessage(m.chat, {
                audio: audioBuffer,
                mimetype: "audio/mpeg",
                fileName: `${title || "audio"}.mp3`,
                ptt: false
            }, { quoted: m })

            m.react("✅")
        } catch (e) {
            console.error("[Play2] Download Error:", e.message)
            m.react("❌")
            m.reply(`❌ *Gagal mengunduh*: ${e.message}`)
        }
        return
    }

    // ━━━ 2. Pencarian ━━━
    const query = rawText
    if (!query) {
        return m.reply(`🎵 *ᴘʟᴀʏ 2*\n\n> Contoh:\n\`${m.prefix}play2 komang\``)
    }

    // Jaga-jaga: ID tombol jangan sampai jadi query pencarian
    if (query.includes(BTN_PREFIX)) return

    m.react("🎧")

    try {
        const search = await yts(query)
        if (!search.videos?.length) throw new Error("Video tidak ditemukan")

        const video = search.videos[0]
        const rows = search.videos.slice(0, 10).map((v) => ({
            header: v.title,
            title: v.author.name,
            description: "🌏 Klik untuk memutar musik ini",
            id: `${m.prefix}${BTN_PREFIX}${v.url}`
        }))

        await sock.sendMessage(m.chat, {
            image: { url: video.thumbnail },
            caption: `🍀 *PLAY MUSIK*

Hallo *${m.pushName}*

Nampaknya kamu mau mendengarkan musik ini
- Judul : \`\`\`${video.title}\`\`\`
- Channel : *${video.author.name}*
- Durasi : *${video.timestamp || video.duration}*

Mau putar lagu nya enggak? kalau mau tinggal tekan tombol "Putar" di bawah ini
`,
            footer: `${config.bot.name}`,
            interactiveButtons: [
                {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                        display_text: "🍕 PUTAR",
                        id: `${m.prefix}${BTN_PREFIX}${video.url}`
                    })
                },
                {
                    name: "single_select",
                    buttonParamsJson: JSON.stringify({
                        title: "Musik semacamnya",
                        sections: [
                            {
                                title: "List Musik yang hampir sama",
                                rows
                            }
                        ]
                    })
                }
            ]
        }, { quoted: m })

        m.react("✅")
    } catch (err) {
        console.error("[Play2]", err)
        m.react("❌")
        m.reply(`❌ *Error*: ${err.message || err}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}