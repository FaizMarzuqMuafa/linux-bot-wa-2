const { generateWAMessage, generateWAMessageFromContent, jidNormalizedUser, delay } = require('nakano')
const { getDatabase } = require('../../src/lib/database')
const axios = require('axios')
const https = require('https')
const crypto = require('crypto')

const pluginConfig = {
    name: 'pins',
    alias: ['pinsearch', 'pinterestsearch'],
    category: 'search',
    description: 'Cari gambar di Pinterest (album)',
    usage: '.pins <query>',
    example: '.pins Zhao Lusi',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const TARGET_COUNT = 5

// ==========================================
// SCRAPER PINTEREST NATIVE (DARI KODE REFERENSI)
// ==========================================
const agent = new https.Agent({
  rejectUnauthorized: true,
  maxVersion: 'TLSv1.3',
  minVersion: 'TLSv1.2'
})

const defaultHeaders = {
  accept: 'application/json, text/javascript, */*, q=0.01',
  'accept-encoding': 'gzip, deflate',
  'accept-language': 'en-US,en;q=0.9',
  dnt: '1',
  referer: 'https://www.pinterest.com/',
  'sec-ch-ua': '"Not(A:Brand";v="99", "Microsoft Edge";v="133", "Chromium";v="133"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': '"Windows"',
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-origin',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36 Edg/133.0.0.0',
  'x-app-version': 'c056fb7',
  'x-pinterest-appstate': 'active',
  'x-pinterest-pws-handler': 'www/[username]/[slug].js',
  'x-pinterest-source-url': '/hargr003/cat-pictures/',
  'x-requested-with': 'XMLHttpRequest'
}

async function getCookies() {
  try {
    const response = await axios.get('https://www.pinterest.com/csrf_error/', { httpsAgent: agent })
    const setCookieHeaders = response.headers['set-cookie']
    if (setCookieHeaders) {
      const cookies = setCookieHeaders.map((cookieString) => {
        const cookieParts = cookieString.split(';')
        return cookieParts[0].trim()
      })
      return cookies.join('; ')
    }
    return null
  } catch {
    return null
  }
}

const searchPinterestNative = async (query) => {
    try {
        const cookies = await getCookies()
        if (!cookies) return []

        const url = 'https://www.pinterest.com/resource/BaseSearchResource/get/'
        const params = {
            source_url: `/search/pins/?q=${encodeURIComponent(query)}`,
            data: JSON.stringify({
                options: {
                    isPrefetch: false,
                    query: query,
                    scope: 'pins',
                    no_fetch_context_on_resource: false
                },
                context: {}
            }),
            _: Date.now()
        }

        const { data } = await axios.get(url, {
            httpsAgent: agent,
            headers: { ...defaultHeaders, cookie: cookies },
            params
        })

        const results = data?.resource_response?.data?.results || []
        const parsed = []

        for (const item of results) {
            const imageUrl = item.images?.orig?.url || item.images?.['736x']?.url || null
            if (!imageUrl) continue
            parsed.push({ image_url: imageUrl })
        }

        return parsed
    } catch (e) {
        console.log('[Pins][Debug] Native Scraper Error:', e.message)
        return []
    }
}

// ==========================================
// HELPER UNTUK FORMAT MEDIA
// ==========================================
const cleanQuery = (text) => {
    return text
        .replace(/\b(9:16|16:9|1:1|4:3|3:4|wallpaper|wp|hd|hp|android|iphone)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
}

function isValidImageBuffer(buf) {
    if (!buf || buf.length < 500) return false
    if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return true
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return true
    const header6 = buf.slice(0, 6).toString('ascii')
    if (header6 === 'GIF87a' || header6 === 'GIF89a') return true
    if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) return true
    return false
}

async function downloadValidImage(imageUrl) {
    if (!imageUrl) return null
    try {
        const res = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
            timeout: 15000,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
        })
        const contentType = res.headers?.['content-type'] || ''
        if (contentType && !contentType.startsWith('image/')) return null
        const buf = Buffer.from(res.data)
        if (!isValidImageBuffer(buf)) return null
        return buf
    } catch (e) {
        return null
    }
}

function extractImageUrl(item) {
    return item?.image_url || item?.images?.orig?.url || item?.images?.['736x']?.url || null
}

// ==========================================
// HANDLER UTAMA
// ==========================================
async function handler(m, { sock }) {
    const rawQuery = m.text?.trim()
    if (!rawQuery) {
        return m.reply(
            `🔍 *ᴘɪɴᴛᴇʀᴇsᴛ sᴇᴀʀᴄʜ*\n\n` +
            `> Contoh:\n` +
            `\`${m.prefix}pins Zhao Lusi\`\n` +
            `\`${m.prefix}pins Itsuki\``
        )
    }

    const query = cleanQuery(rawQuery)
    if (!query) return m.reply('❌ Query tidak valid setelah dibersihkan.')

    m.react('🕕')

    try {
        // Panggil scraper native
        let candidates = await searchPinterestNative(query)

        if (candidates.length === 0) {
            m.react('❌')
            return m.reply(`❌ Tidak ditemukan hasil untuk: *${query}*\n> Server Pinterest sedang membatasi request, atau query tidak ada hasilnya.`)
        }

        let replyVariant = 1
        try {
            const db = getDatabase()
            replyVariant = db?.setting?.('replyVariant') || db?.db?.data?.settings?.replyVariant || 1
        } catch {
            replyVariant = 1
        }

        if (replyVariant === 14) {
            const imageUrls = candidates
                .slice(0, TARGET_COUNT)
                .map(extractImageUrl)
                .filter(Boolean)

            if (imageUrls.length === 0) {
                m.react('❌')
                return m.reply('❌ Gagal memuat gambar')
            }

            await m.reply(`🔍 *Hasil pencarian Pinterest untuk:* _${query}_`, { image: imageUrls })
            m.react('✅')
            return
        }

        const mediaList = []
        for (const item of candidates) {
            if (mediaList.length >= TARGET_COUNT) break
            const imageUrl = extractImageUrl(item)
            const buf = await downloadValidImage(imageUrl)
            if (buf) mediaList.push({ image: buf })
        }

        if (mediaList.length === 0) {
            m.react('❌')
            return m.reply('❌ Gagal memuat gambar (semua kandidat rusak/invalid)')
        }

        try {
            const opener = generateWAMessageFromContent(
                m.chat,
                {
                    messageContextInfo: { messageSecret: crypto.randomBytes(32) },
                    albumMessage: {
                        expectedImageCount: mediaList.length,
                        expectedVideoCount: 0
                    }
                },
                {
                    userJid: jidNormalizedUser(sock.user.id),
                    quoted: m
                }
            )

            await sock.relayMessage(opener.key.remoteJid, opener.message, {
                messageId: opener.key.id
            })

            await delay(500)

            for (let i = 0; i < mediaList.length; i++) {
                const content = mediaList[i]
                const msg = await generateWAMessage(opener.key.remoteJid, content, {
                    upload: sock.waUploadToServer
                })

                msg.message.messageContextInfo = {
                    messageSecret: crypto.randomBytes(32),
                    messageAssociation: {
                        associationType: 1,
                        parentMessageKey: opener.key
                    }
                }

                await sock.relayMessage(msg.key.remoteJid, msg.message, {
                    messageId: msg.key.id
                })

                if (i < mediaList.length - 1) await delay(300)
            }

            m.react('✅')
        } catch (err) {
            console.log('[Pins] Album gagal, kirim satu-satu:', err.message)
            for (const content of mediaList) {
                await sock.sendMessage(m.chat, content, { quoted: m })
            }
            m.react('✅')
        }
    } catch (err) {
        console.error('[Pins] Error:', err.message)
        m.react('❌')
        m.reply(`❌ *ERROR*\n\n> ${err.message}`)
    }
}

module.exports = { config: pluginConfig, handler }