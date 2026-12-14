const axios = require('axios')
const config = require('../../config')

const pluginConfig = {
    name: 'ssweb',
    alias: ['screenshot', 'ss', 'webss'],
    category: 'tools',
    description: 'Screenshot website (Microlink + cadangan)',
    usage: '.ssweb <url> [--full] [--mobile]',
    example: '.ssweb https://google.com',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true
}

const UA =
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'

function isImage(buf) {
    if (!buf || buf.length < 12) return false
    return (
        (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) || // png
        (buf[0] === 0xff && buf[1] === 0xd8) ||                                       // jpg
        (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP')
    )
}

const SOURCES = [
    {
        name: 'microlink',
        build: (url, o) => {
            const p = new URLSearchParams({
                url,
                screenshot: 'true',
                meta: 'false',
                embed: 'screenshot.url'
            })
            if (o.fullPage) p.set('screenshot.fullPage', 'true')
            if (o.mobile) p.set('device', 'iPhone X')
            return `https://api.microlink.io/?${p}`
        }
    },
    {
        name: 'screenshotapi',
        build: (url, o) => {
            const p = new URLSearchParams({ url })
            if (o.fullPage) p.set('fullPage', 'true')
            return `https://screenshotapi.to/api/v1/public/screenshot?${p}`
        }
    }
]

async function fetchScreenshot(url, opts) {
    const errors = []
    for (const s of SOURCES) {
        try {
            const res = await axios.get(s.build(url, opts), {
                responseType: 'arraybuffer',
                timeout: 90000,
                headers: { 'user-agent': UA, accept: 'image/*,*/*;q=0.8' },
                validateStatus: () => true
            })
            const buf = Buffer.from(res.data)
            if (res.status >= 200 && res.status < 300 && isImage(buf)) return buf

            console.log('[SSWEB]', s.name, res.status, res.headers['content-type'],
                buf.subarray(0, 200).toString('utf8').replace(/\s+/g, ' '))
            throw new Error(`HTTP ${res.status}`)
        } catch (e) {
            errors.push(`${s.name}: ${e.message}`)
        }
    }
    throw new Error(errors.join(' | '))
}

async function handler(m, { sock }) {
    let text = m.text?.trim() || ''

    if (!text) {
        return m.reply(
            `📸 *sᴄʀᴇᴇɴsʜᴏᴛ ᴡᴇʙ*\n\n` +
            `> Screenshot halaman website\n\n` +
            `> *Contoh:*\n` +
            `> ${m.prefix}ssweb https://google.com\n` +
            `> ${m.prefix}ss https://github.com --full\n` +
            `> ${m.prefix}ss https://google.com --mobile`
        )
    }

    const fullPage = /(?:^|\s)--full(?:\s|$)/i.test(text)
    const mobile = /(?:^|\s)--mobile(?:\s|$)/i.test(text)

    text = text
        .replace(/(?:^|\s)--full(?=\s|$)/gi, ' ')
        .replace(/(?:^|\s)--mobile(?=\s|$)/gi, ' ')
        .trim()

    if (!text) {
        return m.reply('❌ Masukkan URL website yang ingin di-screenshot.')
    }

    if (!/^https?:\/\//i.test(text)) {
        text = 'https://' + text
    }

    let parsed
    try {
        parsed = new URL(text)
    } catch {
        return m.reply('❌ URL tidak valid.')
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
        return m.reply('❌ Protokol URL tidak didukung.')
    }

    await m.react('🕕')
    await m.reply(
        config.messages?.wait ||
        '🕕 Tunggu bentar ya~ いつき～なかの✨ lagi mengambil screenshot… ♡'
    )

    try {
        const screenshotBuffer = await fetchScreenshot(parsed.href, { fullPage, mobile })
        console.log('[SSWEB] Screenshot OK:', screenshotBuffer.length, 'bytes')

        const saluranId =
            config.saluran?.id ||
            'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'

        const saluranName =
            config.saluran?.name ||
            config.bot?.name ||
            'Itsuki Bot'

        await sock.sendMessage(
            m.chat,
            {
                image: screenshotBuffer,
                caption:
                    `📸 *sᴄʀᴇᴇɴsʜᴏᴛ ᴡᴇʙ*\n\n` +
                    `> URL: ${parsed.href}\n` +
                    `> Mode: ${mobile ? 'Mobile' : 'Desktop'}\n` +
                    `> Full Page: ${fullPage ? 'Yes' : 'No'}\n\n` +
                    `> ✦ Itsuki Bot ♡`,
                contextInfo: {
                    forwardingScore: 9999,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: saluranId,
                        newsletterName: saluranName,
                        serverMessageId: 127
                    }
                }
            },
            { quoted: m }
        )

        await m.react('✅')
    } catch (error) {
        console.error('[SSWEB ERROR]', error)

        await m.react('❌')
        await m.reply(
            `❌ *ɢᴀɢᴀʟ sᴄʀᴇᴇɴsʜᴏᴛ*\n\n` +
            `> ${error.message || 'Terjadi kesalahan saat mengambil screenshot.'}`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}