const pluginConfig = {
    name: 'imginfo',
    alias: ['imageinfo', 'infoimg', 'cekgambar', 'imgmeta'],
    category: 'utility',
    description: 'Tampilkan info gambar: resolusi, ukuran file, format, aspect ratio, orientasi',
    usage: 'reply gambar + .imginfo',
    example: 'reply foto + .imginfo',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

function fmtBytes(n) {
    const b = Number(n) || 0
    if (b < 1024) return `${b} B`
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(2)} KB`
    return `${(b / (1024 * 1024)).toFixed(2)} MB`
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b) }

function aspectRatio(w, h) {
    if (!w || !h) return '-'
    const g = gcd(w, h)
    return `${w / g}:${h / g}`
}

function orientation(w, h) {
    if (!w || !h) return '-'
    if (w === h) return '⬛ Square'
    return w > h ? '🟦 Landscape' : '🟨 Portrait'
}

// ── Parser manual (fallback kalau sharp & image-size nggak ada) ─────────────
function parseManual(buf) {
    try {
        // PNG
        if (buf.length > 24 &&
            buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
            const w = buf.readUInt32BE(16)
            const h = buf.readUInt32BE(20)
            return { width: w, height: h, format: 'png' }
        }
        // GIF
        if (buf.length > 10 &&
            buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
            const w = buf.readUInt16LE(6)
            const h = buf.readUInt16LE(8)
            return { width: w, height: h, format: 'gif' }
        }
        // JPEG
        if (buf[0] === 0xFF && buf[1] === 0xD8) {
            let i = 2
            while (i < buf.length - 1) {
                if (buf[i] !== 0xFF) { i++; continue }
                const marker = buf[i + 1]
                if (marker >= 0xC0 && marker <= 0xCF &&
                    marker !== 0xC4 && marker !== 0xC8 && marker !== 0xCC) {
                    const h = buf.readUInt16BE(i + 5)
                    const w = buf.readUInt16BE(i + 7)
                    return { width: w, height: h, format: 'jpeg' }
                }
                const len = buf.readUInt16BE(i + 2)
                if (!len || len < 2) break
                i += 2 + len
            }
        }
        // WEBP
        if (buf.length > 30 &&
            buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
            buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) {
            const chunk = buf.slice(12, 16).toString('ascii')
            if (chunk === 'VP8 ') {
                return {
                    width: buf.readUInt16LE(26) & 0x3FFF,
                    height: buf.readUInt16LE(28) & 0x3FFF,
                    format: 'webp'
                }
            }
            if (chunk === 'VP8L') {
                const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24]
                const w = (((b1 & 0x3F) << 8) | b0) + 1
                const h = (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6)) + 1
                return { width: w, height: h, format: 'webp' }
            }
            if (chunk === 'VP8X') {
                const w = buf.readUIntLE(24, 3) + 1
                const h = buf.readUIntLE(27, 3) + 1
                return { width: w, height: h, format: 'webp' }
            }
        }
    } catch {}
    return null
}

async function getImageMeta(buffer) {
    // 1. coba sharp
    try {
        const sharp = require('sharp')
        const meta = await sharp(buffer).metadata()
        if (meta?.width && meta?.height) {
            return {
                width: meta.width,
                height: meta.height,
                format: meta.format || 'unknown',
                channels: meta.channels,
                hasAlpha: !!meta.hasAlpha,
                space: meta.space || '-',
                source: 'sharp'
            }
        }
    } catch {}

    // 2. coba image-size
    try {
        const sizeOf = require('image-size')
        const fn = sizeOf.imageSize || sizeOf
        const meta = fn(buffer)
        if (meta?.width && meta?.height) {
            return {
                width: meta.width,
                height: meta.height,
                format: meta.type || 'unknown',
                source: 'image-size'
            }
        }
    } catch {}

    // 3. parser manual
    const manual = parseManual(buffer)
    if (manual) return { ...manual, source: 'manual' }

    return null
}

async function handler(m, { sock }) {
    const quoted = m.quoted || m
    const type = quoted.type || quoted.mtype || m.type || ''

    const isImage = /image/i.test(type) ||
        quoted.message?.imageMessage ||
        m.message?.imageMessage

    if (!isImage) {
        return m.reply(
            `🖼️ *ɪᴍɢ ɪɴꜰᴏ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🖼️\n\n` +
            `> Reply gambar/foto dengan command ini ya~\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> 1. Reply foto yang mau dicek\n` +
            `> 2. Ketik \`${m.prefix}imginfo\`\n\n` +
            `> _Support: PNG, JPG, GIF, WEBP~ 💕🌸_`
        )
    }

    await m.react('🔍')

    try {
        let buffer = null
        try {
            buffer = m.quoted ? await m.quoted.download() : await m.download()
        } catch {}

        if (!buffer || !buffer.length) {
            await m.react('❌')
            return m.reply(
                `❌ *ɢᴀɢᴀʟ ᴜɴᴅᴜʜ ɢᴀᴍʙᴀʀ*\n\n` +
                `> Buffer kosong setelah download~\n` +
                `> _Coba reply ulang gambar, pastiin belum expired~ 💕_`
            )
        }

        const meta = await getImageMeta(buffer)
        if (!meta) {
            await m.react('❌')
            return m.reply(
                `❌ *ꜰᴏʀᴍᴀᴛ ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟɪ*\n\n` +
                `> Ukuran buffer: ${fmtBytes(buffer.length)}\n` +
                `> _Format mungkin korup atau belum didukung~_`
            )
        }

        const { width, height, format } = meta
        const mp = width && height ? ((width * height) / 1_000_000).toFixed(2) : '-'
        const ratio = aspectRatio(width, height)
        const orient = orientation(width, height)

        const line = (label, value) => `┃ ${label.padEnd(10, ' ')}: ${value}\n`

        const teks =
            `🖼️ *ɪᴍɢ ɪɴꜰᴏ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🖼️\n\n` +
            `╭┈┈⬡「 📐 *ᴅɪᴍᴇɴsɪ* 」\n` +
            line('ʀᴇsᴏʟᴜsɪ', `*${width} × ${height}* px`) +
            line('ᴍᴇɢᴀᴘɪx', `${mp} MP`) +
            line('ʀᴀsɪᴏ', ratio) +
            line('ᴏʀɪᴇɴ', orient) +
            `╰┈┈⬡\n\n` +
            `╭┈┈⬡「 💾 *ꜰɪʟᴇ* 」\n` +
            line('ꜰᴏʀᴍᴀᴛ', String(format || '-').toUpperCase()) +
            line('ᴜᴋᴜʀᴀɴ', fmtBytes(buffer.length)) +
            (meta.channels != null ? line('ᴄʜᴀɴɴᴇʟ', meta.channels) : '') +
            (meta.hasAlpha != null ? line('ᴀʟᴘʜᴀ', meta.hasAlpha ? '✅ ada' : '❌ tidak') : '') +
            (meta.space ? line('ᴄᴏʟᴏʀ', meta.space) : '') +
            `╰┈┈⬡\n\n` +
            `> _Terbaca via ${meta.source}~ 💕🌸_`

        await m.react('✅')
        return m.reply(teks)

    } catch (e) {
        await m.react('💔')
        return m.reply(`💔 *ɢᴀɢᴀʟ ᴀɴᴀʟɪsɪs ɢᴀᴍʙᴀʀ*\n\n> _${e.message}_`)
    }
}

module.exports = { config: pluginConfig, handler }