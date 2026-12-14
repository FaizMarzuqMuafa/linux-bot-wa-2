/**
 * Sumber asli : Fake TikTok DM (ESM)
 * Scraper asli: @zenaveline/scraper
 * Penyesuaian : by Sea — untuk Itsuki Bot
 */

const fs = require('fs')
const path = require('path')
const os = require('os')

const pluginConfig = {
    name: 'faketiktok',
    alias: ['fakett', 'fakedmtt'],
    category: 'canvas',
    description: 'Buat gambar fake DM TikTok',
    usage: 'reply foto + .faketiktok <username>|<pesan>',
    example: '.faketiktok Sea|Halo semuanya 😂',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

// ── AUTO-PATCH LIBRARY ───────────────────────────────────────────────────────
// Menambal library otomatis (anti hilang saat bot di-share/update)
try {
    const scraperPath = path.join(process.cwd(), 'node_modules', '@zenaveline', 'scraper', 'src', 'tiktokdm-qc.js')
    if (fs.existsSync(scraperPath)) {
        let code = fs.readFileSync(scraperPath, 'utf8')
        let changed = false

        // 1. Ganti URL font emoji yang 404 ke URL yang masih hidup
        const oldUrl = 'https://cdn.statically.io/gh/googlefonts/noto-emoji@main/fonts/NotoColorEmoji.ttf'
        const newUrl = 'https://github.com/googlefonts/noto-emoji/raw/v2.051/fonts/NotoColorEmoji.ttf'
        if (code.includes(oldUrl)) {
            code = code.split(oldUrl).join(newUrl)
            changed = true
        }

        // 2. Tambal redirect 307/308 (biar bisa download template & font)
        if (code.includes('res.statusCode === 301 || res.statusCode === 302')) {
            code = code.replace(/if \(res\.statusCode === 301 \|\| res\.statusCode === 302\)/, 'if ([301, 302, 307, 308].includes(res.statusCode))')
            changed = true
        }

        if (changed) {
            fs.writeFileSync(scraperPath, code)
            console.log('[faketiktok] Library @zenaveline/scraper berhasil di-patch otomatis.')
        }
    }
} catch (e) {
    console.error('[faketiktok] Gagal nambal library:', e.message)
}
// ─────────────────────────────────────────────────────────────────────────────

async function handler(m, { sock }) {
    const q = m.quoted || m
    const type = q.type || q.mtype || m.type || ''

    const isImage = /image/i.test(type) ||
        q.message?.imageMessage ||
        m.message?.imageMessage

    if (!isImage) {
        return m.reply(
            `Reply sebuah foto dengan caption:\n\n` +
            `\`${m.prefix}${m.command} Sea|Halo semuanya 😂\``
        )
    }

    const text = (m.args?.join(' ') || m.text || '').trim()
    if (!text || !text.includes('|')) {
        return m.reply(
            `Format salah.\n\n` +
            `Contoh:\n` +
            `\`${m.prefix}${m.command} Sea|Halo semuanya 😂\``
        )
    }

    const [username, ...msg] = text.split('|')
    const chat = msg.join('|').trim()

    if (!username?.trim() || !chat) {
        return m.reply(
            `Format salah.\n\n` +
            `Contoh:\n` +
            `\`${m.prefix}${m.command} Sea|Halo semuanya 😂\``
        )
    }

    await m.react('🕒')

    let tempFile = null
    try {
        const imgBuffer = await q.download()
        if (!imgBuffer) throw new Error('Gagal mengunduh gambar')

        tempFile = path.join(os.tmpdir(), `tt-${Date.now()}.jpg`)
        fs.writeFileSync(tempFile, imgBuffer)

        const scraperModule = await import('@zenaveline/scraper')
        const scraper = scraperModule.default || scraperModule

        const buffer = await scraper['tiktokdm-qc'](
            username.trim(),
            chat,
            tempFile,
            null
        )

        if (!buffer) throw new Error('Gagal membuat gambar dari scraper')

        await m.react('✅')
        return sock.sendMessage(
            m.chat,
            {
                image: buffer,
                caption: `✅ *ꜰᴀᴋᴇ ᴛɪᴋᴛᴏᴋ ᴅᴍ* ✅\n\n> _${username.trim()} • ${chat}_~ 💕🌸`
            },
            { quoted: m }
        )

    } catch (e) {
        console.error('[faketiktok]', e)
        await m.react('💔')
        return m.reply(
            `💔 *ɢᴀɢᴀʟ ʙᴜᴀᴛ ɢᴀᴍʙᴀʀ*\n\n` +
            `> _${e.message}_\n\n` +
            `> Coba lagi nanti ya~ 💕`
        )
    } finally {
        if (tempFile && fs.existsSync(tempFile)) {
            try { fs.unlinkSync(tempFile) } catch {}
        }
    }
}

module.exports = {
    config: pluginConfig,
    handler
}