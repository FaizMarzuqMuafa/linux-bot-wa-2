/**
✧ Name    : ttstiker
✧ Category: downloader
✧ Scraper : zocialcomment.com (creator: hilman)
✧ Channel : https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w
✧ Disesuaikan untuk Itsuki Bot
**/

const axios = require('axios')
const config = require('../../config')

const pluginConfig = {
    name: 'ttstiker',
    alias: ['ttsticker', 'ttsiker', 'tiktoksticker', 'ttstickers'],
    category: 'downloader',
    description: 'Ambil stiker/foto dari komentar video TikTok',
    usage: '.ttstiker <link video TikTok>',
    example: '.ttstiker https://vt.tiktok.com/ZSjXYaBc/',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const BASE_URL = 'https://zocialcomment.com'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
const MAX_KIRIM = 10      // maksimal media yang dikirim per command
const JEDA_KIRIM = 1200   // jeda antar kiriman (ms)
const MAX_POLLING = 15    // 15 x 2 detik = maks 30 detik nunggu scan

function wm() {
    const nama = (config.owner && config.owner.name) || 'SeaPRST || Died100'
    return 'ᴅɪsᴇsᴜᴀɪᴋᴀɴ ᴏʟᴇʜ ' + nama + ' • scraper: hilman'
}

function tunggu(ms) {
    return new Promise((r) => setTimeout(r, ms))
}

function ambilPesanError(err) {
    let msg = (err && err.message) ? err.message : String(err)
    if (err && err.response && err.response.data) {
        const d = err.response.data
        if (typeof d === 'string') msg = d.slice(0, 150)
        else if (d.message) msg = d.message
        else if (d.error) msg = d.error
    }
    return msg
}

/* ── Scraper zocialcomment (by hilman) ── */
async function tiktokSticker(input) {
    const headers = { 'User-Agent': UA, 'Accept': 'application/json, text/plain, */*' }

    const uuidMatch = input.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)
    let token = uuidMatch ? uuidMatch[0] : null

    if (!token) {
        const scanRes = await axios.post(BASE_URL + '/api/stickers/scan', { url: input.trim() }, {
            headers: Object.assign({}, headers, {
                'Content-Type': 'application/json',
                'Origin': BASE_URL,
                'Referer': BASE_URL + '/tools/tiktok-stickers-download'
            }),
            timeout: 30000,
            validateStatus: () => true
        })
        if (scanRes.status < 200 || scanRes.status >= 300) {
            throw new Error('Scan gagal: HTTP ' + scanRes.status)
        }
        const scanJson = scanRes.data || {}
        token = scanJson.data && scanJson.data.downloadToken
        if (!token) throw new Error(scanJson.message || 'Gagal memulai scan stiker.')
    }

    let data = null
    for (let i = 0; i < MAX_POLLING; i++) {
        const res = await axios.get(BASE_URL + '/api/stickers/' + token, {
            headers: Object.assign({}, headers, { Referer: BASE_URL + '/tools/tiktok-stickers-download/' + token }),
            timeout: 30000,
            validateStatus: () => true
        })
        if (res.status < 200 || res.status >= 300) throw new Error('Fetch error: HTTP ' + res.status)

        data = (res.data && res.data.data) || null
        if (data && data.error) throw new Error(data.error)
        if (!data || !data.scanning) break

        await tunggu(2000)
    }

    if (!data) throw new Error('Data stiker tidak ditemukan.')
    if (data.scanning) throw new Error('Scan belum selesai, coba lagi sebentar lagi.')

    const pictures = (data.pictures || []).map((p) => ({
        id: p.id,
        type: p.type,
        isAnimated: p.type === 'sticker' || !!(p.url && p.url.includes('.awebp')),
        url: p.url,
        thumb: p.thumb
    }))

    return {
        token: data.downloadToken || token,
        url: data.url,
        scannedComments: data.scannedComments || 0,
        videoTotal: data.videoTotal || 0,
        totalPictures: pictures.length,
        pictures
    }
}

async function downloadMedia(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 40000,
        headers: { 'User-Agent': UA, Referer: 'https://www.tiktok.com/' }
    })
    return Buffer.from(res.data)
}

/* ═══════════════════ HANDLER ═══════════════════ */
async function handler(m, { sock }) {
    const text = m.text?.trim() || ''
    const input = text.split(/\s+/).filter(Boolean)[0] || ''
    const prefix = m.prefix || '.'
    const jid = m.chat || m.from || (m.key && m.key.remoteJid)

    if (!input) {
        return m.reply(
            '📦 *ᴛᴛ sᴛɪᴋᴇʀ* 🎤\n\n' +
            '> いつき～なかの✨ butuh link TikTok dulu dong~ ✨\n\n' +
            '*ᴄᴏɴᴛᴏʜ:*\n' +
            '> ' + prefix + 'ttstiker https://vt.tiktok.com/ZSjXYaBc/\n' +
            '> ' + prefix + 'ttstiker https://zocialcomment.com/id/tools/tiktok-stickers-download/<token>\n\n' +
            '> ' + wm()
        )
    }

    if (!/tiktok\.com|zocialcomment\.com|^[0-9a-f-]{36}$/i.test(input)) {
        return m.reply('⚠️ Itu bukan link TikTok.\n\n> Contoh: ' + prefix + 'ttstiker https://vt.tiktok.com/ZSjXYaBc/')
    }

    await m.react('🕕')

    try {
        const res = await tiktokSticker(input)

        if (!res.pictures.length) {
            await m.react('❌')
            return m.reply(
                '❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ʜᴀsɪʟ*\n\n' +
                '> Gak ada stiker/foto di komentar video ini (' + res.scannedComments + ' komentar discan).\n\n' +
                '> ' + wm()
            )
        }

        const kirim = res.pictures.slice(0, MAX_KIRIM)
        await m.reply(
            '✅ *ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n' +
            '> ' + res.totalPictures + ' media dari ' + res.scannedComments + ' komentar\n' +
            '> いつき～なかの✨ kirim ' + kirim.length + (res.totalPictures > kirim.length ? ' pertama' : '') + ' ya~ ✨\n\n' +
            '> ' + wm()
        )

        let berhasil = 0
        for (const pic of kirim) {
            try {
                const buffer = await downloadMedia(pic.url)
                if (pic.isAnimated) {
                    await sock.sendMessage(jid, { sticker: buffer }, { quoted: m })
                } else {
                    await sock.sendMessage(jid, { image: buffer, caption: '> ' + wm() }, { quoted: m })
                }
                berhasil++
            } catch (e) {
                console.error('[ttstiker] gagal kirim 1 media:', ambilPesanError(e))
            }
            await tunggu(JEDA_KIRIM)
        }

        if (!berhasil) {
            await m.react('❌')
            return m.reply('❌ Media ketemu, tapi semuanya gagal didownload/dikirim.\n\n> Coba lagi ya~')
        }
        return m.react('✅')
    } catch (error) {
        console.error('[ttstiker] Error:', error)
        await m.react('❌')
        return m.reply(
            '❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n' +
            '> ' + ambilPesanError(error) + '\n\n' +
            '> Coba lagi ya, いつき～なかの✨ janji next take bakal lebih bagus~'
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}