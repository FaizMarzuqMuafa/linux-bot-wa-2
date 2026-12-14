// Helper terpusat untuk VamxAPI (https://vamxapi.my.id)
// Semua plugin yang sebelumnya pakai API luar (faa, neoxr, nexray, dll)
// sekarang lewat sini. Format response: { status, code, creator, result }
const axios = require('axios')
const config = require('../../config')

const BASE_URL = 'https://vamxapi.my.id'

function getKey() {
    const key = config.APIkey?.vamx || config.vamxApiKey || ''
    if (!key) throw new Error('API key VamxAPI belum diisi (config.APIkey.vamx)')
    return key
}

function unwrap(body) {
    if (!body || body.status === false) {
        throw new Error(body?.message || body?.error || 'VamxAPI mengembalikan error')
    }
    return body.result
}

// GET endpoint VamxAPI, return `result`
async function vamxGet(path, params = {}, { timeout = 60000 } = {}) {
    const apikey = getKey()
    const { data } = await axios.get(BASE_URL + path, {
        params: { ...params, apikey },
        headers: { 'x-api-key': apikey },
        timeout
    })
    return unwrap(data)
}

// POST endpoint VamxAPI (body JSON atau multipart), return `result`
async function vamxPost(path, body = {}, { params = {}, timeout = 60000 } = {}) {
    const apikey = getKey()
    const { data } = await axios.post(BASE_URL + path, body, {
        params: { ...params, apikey },
        headers: { 'x-api-key': apikey },
        timeout
    })
    return unwrap(data)
}

// Download file biner (gambar/video/audio) dari URL hasil VamxAPI
async function vamxDownload(url, { timeout = 60000 } = {}) {
    const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout })
    return Buffer.from(data)
}

// Adapter untuk plugin tiktok lama: hasil VamxAPI diubah ke bentuk
// { status, result } yang sama seperti response faa (alternatives, data, music_info)
async function vamxTiktok(url) {
    const r = await vamxGet('/api/v1/download/tiktok', { url })
    const isImage = r?.type === 'image'
    return {
        status: true,
        result: {
            type: r?.type,
            title: r?.title,
            duration: r?.duration,
            author: r?.author,
            data: isImage ? (r?.images || []) : (r?.video || r?.downloads?.video),
            alternatives: {
                hd: r?.downloads?.hdVideo,
                selected: r?.downloads?.video || r?.video,
                sd: r?.downloads?.video || r?.video
            },
            music_info: { url: r?.downloads?.audio || r?.audio },
            images: r?.images || []
        }
    }
}

function pickYoutubeAudioUrl(r) {
    if (!r || typeof r !== 'object') return null
    const medias = Array.isArray(r.medias) ? r.medias : []
    const audios = Array.isArray(r.audios) ? r.audios : []
    const videos = Array.isArray(r.videos) ? r.videos : []

    const mediaAudio = medias.find(x => x && x.type === 'audio' && (x.url || x.download_url))
    const audioItem = audios.find(x => x && (x.url || x.download_url || x.link))
    const selectedIsMp3 = String(r.selected_resolution || r.quality || '').toLowerCase().includes('mp3')

    const candidates = [
        r.audio,
        r.mp3,
        r.downloads?.audio,
        r.downloads?.mp3,
        r.downloads?.m4a,
        mediaAudio?.url,
        mediaAudio?.download_url,
        audioItem?.url,
        audioItem?.download_url,
        audioItem?.link,
        selectedIsMp3 ? r.download_url : null,
        selectedIsMp3 ? r.url : null,
        // some responses put audio in videos/audios-like mixed arrays
        videos.find(x => String(x?.type || x?.extension || '').toLowerCase().includes('audio') || String(x?.quality || '').toLowerCase().includes('mp3'))?.url
    ]

    for (const c of candidates) {
        if (typeof c === 'string' && /^https?:\/\//i.test(c)) return c
    }
    return null
}

// Audio YouTube: bentuk { status, result: { mp3, title, thumbnail, duration } }
async function vamxYtAudio(url) {
    let r = null
    let lastErr = null

    // Coba minta format mp3 dulu (endpoint default sering balikin video/mp4 saja).
    for (const params of [{ url, format: 'mp3' }, { url, format: 'm4a' }, { url }]) {
        try {
            r = await vamxGet('/api/v1/download/youtube', params, { timeout: 90000 })
            const mp3 = pickYoutubeAudioUrl(r)
            if (mp3) {
                return {
                    status: true,
                    result: {
                        mp3,
                        title: r?.title || r?.metadata?.title || '',
                        thumbnail: r?.thumbnail || r?.metadata?.thumbnail || '',
                        duration: r?.duration || r?.metadata?.duration || 0,
                        source_url: r?.metadata?.videoUrl || url
                    }
                }
            }
            lastErr = new Error('Response YouTube tidak berisi URL audio')
        } catch (e) {
            lastErr = e
        }
    }

    throw new Error(`VamxAPI YouTube audio gagal: ${lastErr?.message || 'URL audio tidak ditemukan'}`)
}

// Pencarian + audio untuk perintah .play (menggantikan ytplay/soundcloud faa)
async function vamxYtPlay(query) {
    const s = await vamxGet('/api/v1/search/youtube', { q: query, limit: 1 })
    const item = s?.items?.[0]
    if (!item) throw new Error('Lagu tidak ditemukan')
    const dl = await vamxYtAudio(item.url)
    return {
        status: true,
        result: {
            title: item.title || dl.result.title,
            author: item.author?.name || item.channel || 'Unknown',
            duration_timestamp: item.duration || formatSeconds(dl.result.duration),
            views: item.views || 0,
            mp3: dl.result.mp3,
            thumbnail: item.thumbnail || dl.result.thumbnail,
            url: item.url
        }
    }
}

function formatSeconds(sec) {
    const n = Number(sec)
    if (!Number.isFinite(n) || n <= 0) return '0:00'
    const m = Math.floor(n / 60)
    const s = Math.floor(n % 60)
    return `${m}:${String(s).padStart(2, '0')}`
}

// Teks dari LLM VamxAPI (ai/llama). Sampel belum tersedia, jadi field jawaban
// dibaca dari beberapa nama umum; kalau tidak ketemu, error dilempar (tidak diam-diam).
async function vamxLlmText(prompt) {
    const r = await vamxPost('/api/v1/ai/llama', { prompt })
    if (typeof r === 'string') return r.trim()
    const text = r?.message ?? r?.reply ?? r?.text ?? r?.answer ?? r?.response ?? r?.content
    if (typeof text !== 'string' || !text.trim()) {
        throw new Error('VamxAPI llama: field jawaban tidak dikenali')
    }
    return text.trim()
}

// Audio TTS karakter: mengembalikan Buffer audio
async function vamxTtsCharacter(text, character) {
    const r = await vamxGet('/api/v1/ai/tts-character', { text, character }, { timeout: 60000 })
    if (r?.audio_base64) return Buffer.from(r.audio_base64, 'base64')
    if (r?.data_uri) return Buffer.from(r.data_uri.split(',')[1], 'base64')
    throw new Error('VamxAPI tts-character: audio kosong')
}

// NGL: kirim pesan ke link ngl.link/<username>
async function vamxNgl(link, message, count = 1) {
    const username = String(link).trim().replace(/\/+$/, '').split('/').pop().split('?')[0]
    return vamxPost('/api/v1/tools/ngl', { username, message, count, delay: 0 })
}

// Upload buffer ke VamxAPI (catbox, permanen). Return URL publik.
async function vamxUpload(buffer, filename = 'file.bin') {
    const r = await vamxPost('/api/v1/upload/catbox', { base64: Buffer.from(buffer).toString('base64'), filename }, { timeout: 120000 })
    const url = r?.url || r?.link || r?.file
    if (typeof url !== 'string' || !url) throw new Error('VamxAPI upload: URL tidak ditemukan')
    return url
}

module.exports = { BASE_URL, vamxGet, vamxPost, vamxDownload, vamxTiktok, vamxYtAudio, vamxYtPlay, vamxLlmText, vamxTtsCharacter, vamxNgl, vamxUpload }
