const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')

const AI = { warn: (...a) => console.error('[lirik]', ...a) }
const sleep = ms => new Promise(r => setTimeout(r, ms))

// Request dengan retry untuk error 5xx / 429 / timeout
async function req(url, opts = {}, tries = 3) {
    let err
    for (let i = 0; i < tries; i++) {
        try {
            return await axios.get(url, {
                timeout: 15000,
                headers: { 'User-Agent': 'ItsukiBot/1.0 (https://github.com/hsnai)' },
                ...opts
            })
        } catch (e) {
            err = e
            const s = e.response?.status
            // error 4xx (selain 429) tidak perlu diulang
            if (s && s < 500 && s !== 429) break
            await sleep(1000 * (i + 1))
        }
    }
    throw err
}

async function fromVamx(query) {
    const p = query.split(/\s*[-–]\s*/)
    const artis = p.length >= 2 ? p[0].trim() : ''
    const judul = p.length >= 2 ? p.slice(1).join(' ').trim() : query.trim()

    const r = await vamxGet('/api/v1/search/lyrics-lrc', artis ? { q: judul, artist: artis } : { q: judul })
    const lirik = Array.isArray(r?.lines) && r.lines.length
        ? r.lines.join('\n').trim()
        : (r?.synced_lyrics || '').replace(/^\[[^\]]*\]\s?/gm, '').trim()
    if (!lirik) return null

    return { judul: r.track_name || judul, artis: r.artist_name || artis, lirik, sumber: 'VamxAPI' }
}

async function getLyrics(query) {
    let lastErr
    for (const sumber of [fromVamx]) {
        try {
            const r = await sumber(query)
            if (r) return r
        } catch (e) {
            lastErr = e
            AI.warn(sumber.name, e.message)
        }
    }
    throw new Error(
        lastErr
            ? 'Server lirik lagi gangguan, coba lagi nanti ya'
            : 'Lirik tidak ditemukan'
    )
}

const pluginConfig = {
    name: 'lyrics',
    alias: ['lyric', 'lirik', 'liriklagu'],
    category: 'search',
    description: 'Cari lirik lagu',
    usage: '.lirik <query>',
    example: '.lirik Somewhere only we know',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const query = m.text?.trim()

    if (!query) {
        return m.reply(
            `╭┈┈⬡「 ʟɪʀɪᴋ ʟᴀɢᴜ 」\n` +
            `│ Masukkan kata kunci pencarian\n` +
            `│\n` +
            `│ Contoh: \`${m.prefix}lirik Somewhere only we know\`\n` +
            `╰┈┈⬡`
        )
    }

    await m.react('🔍')

    try {
        const hasil = await getLyrics(query)

        let teks = `╭┈┈⬡「 🎶 ʟɪʀɪᴋ ʟᴀɢᴜ 」\n`
        teks += `│ *${hasil.judul}*\n`
        teks += `│ ${hasil.artis}\n`
        teks += `╰┈┈⬡\n\n`
        teks += `${hasil.lirik}\n\n`
        teks += `> sumber: ${hasil.sumber}`

        await m.reply(teks)
        await m.react('💖')
    } catch (error) {
        AI.warn(error)
        await m.react('❌')
        await m.reply(
            `╭┈┈⬡「 ❌ ᴇʀʀᴏʀ 」\n` +
            `│ いつき～なかの✨ gagal nemuin liriknya~ 🌸\n` +
            `│ ${error.message}\n` +
            `╰┈┈⬡`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}