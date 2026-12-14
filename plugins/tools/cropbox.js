/**
 ╔══════════════════════════════
      ⧉  [Crop Box] — [Tools]
 ╚══════════════════════════════

  ✧ Name         : Crop Box
  ✧ Category     : tools
  ✧ Type         : Plugin CJS
  ✧ Command      : .cropbox / .cbox
  ✧ Desc         : Crop area dalam kotak hijau yang digambar di foto/video/gif/stiker

  ── Info ─────────────────────────
  ✦ Dibuat       : HsnAi™
  ✦ Bot          : Itsuki Bot (nakano)
  ✦ Cara kerja   : Deteksi pixel hijau terang → cari bounding box →
                   crop area di dalamnya → kirim hasilnya
  ✦ Support      : image (jpg/png/webp), sticker (webp), gif, video (mp4/dll)
  ✦ Video/GIF    : Deteksi kotak dari frame pertama, crop semua frame,
                   output sebagai video mp4 (video) atau gif (gif/stiker animasi)

  「いつき～なかの✨」 Mohon jangan hapus watermark ini
**/

const sharp = require('sharp')
const { execFile } = require('child_process')
const { promisify } = require('util')
const fs = require('fs')
const os = require('os')
const path = require('path')

const execFileAsync = promisify(execFile)

const pluginConfig = {
    name: 'cropbox',
    alias: ['cbox'],
    category: 'tools',
    description: 'Crop area dalam kotak hijau yang digambar di foto/video/gif/stiker',
    usage: '.cropbox (reply/kirim media dengan kotak hijau)',
    example: '.cropbox',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true
}

// ── Konstanta warna hijau ─────────────────────────────────────────────────────
// Threshold deteksi warna "neon hijau / cyan" dari annotasi WA
// Cover: #00ff00 (hijau), #00ffcc (cyan-green), #00e676, #69ff47, dll
const GREEN_MIN_G = 150      // G harus cukup tinggi
const GREEN_MAX_R = 180      // R boleh agak tinggi (cover cyan)
const GREEN_MAX_B = 220      // B boleh tinggi (cover cyan/teal)
const GREEN_MIN_RATIO = 1.15 // G harus sedikit dominan
const CROP_PADDING = 12

// ── Media type detection ──────────────────────────────────────────────────────
function detectMediaType(x) {
    if (!x) return null
    const mime = x.mimetype || x.msg?.mimetype || ''
    if (x.isImage || x.type === 'imageMessage' || x.mtype === 'imageMessage') {
        if (/webp/i.test(mime)) return 'sticker-static'
        return 'image'
    }
    if (x.isSticker || x.type === 'stickerMessage' || x.mtype === 'stickerMessage') {
        return x.isAnimated ? 'sticker-animated' : 'sticker-static'
    }
    if (x.isVideo || x.type === 'videoMessage' || x.mtype === 'videoMessage') {
        if (/gif/i.test(mime)) return 'gif'
        return 'video'
    }
    if (/^image\/(jpe?g|png|webp)/i.test(mime)) return 'image'
    if (/^video\//i.test(mime)) return 'video'
    return null
}

// ── Green pixel detection ─────────────────────────────────────────────────────
function isGreen(r, g, b) {
    if (g < GREEN_MIN_G) return false
    if (r > GREEN_MAX_R) return false
    if (b > GREEN_MAX_B) return false
    // G harus dominan terhadap R (atau B kalau R sangat kecil = pure cyan ok)
    if (g < r * GREEN_MIN_RATIO && g < b * GREEN_MIN_RATIO) return false
    // Bukan abu-abu/putih: minimal ada saturasi
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    if (max === 0) return false
    const saturation = (max - min) / max
    if (saturation < 0.3) return false
    return true
}

async function detectBox(buffer) {
    const { data, info } = await sharp(buffer)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })

    const { width, height, channels } = info
    let minX = width, minY = height, maxX = 0, maxY = 0
    let found = 0

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * channels
            if (isGreen(data[i], data[i + 1], data[i + 2])) {
                if (x < minX) minX = x
                if (x > maxX) maxX = x
                if (y < minY) minY = y
                if (y > maxY) maxY = y
                found++
            }
        }
    }

    if (found < 50) throw Object.assign(
        new Error('Kotak hijau tidak ditemukan di gambar ini'),
        { status: 404 }
    )

    const boxW = maxX - minX
    const boxH = maxY - minY
    if (boxW < 10 || boxH < 10) throw Object.assign(
        new Error('Kotak hijau terlalu kecil untuk di-crop'),
        { status: 400 }
    )

    const left   = Math.max(0, minX + CROP_PADDING)
    const top    = Math.max(0, minY + CROP_PADDING)
    const right  = Math.min(width,  maxX - CROP_PADDING)
    const bottom = Math.min(height, maxY - CROP_PADDING)
    const w = right - left
    const h = bottom - top

    if (w < 4 || h < 4) throw Object.assign(
        new Error('Area dalam kotak terlalu kecil setelah padding'),
        { status: 400 }
    )

    return { left, top, w, h, boxW, boxH }
}

// ── Crop image/sticker static ─────────────────────────────────────────────────
async function cropImage(buffer) {
    const box = await detectBox(buffer)
    const cropped = await sharp(buffer)
        .extract({ left: box.left, top: box.top, width: box.w, height: box.h })
        .jpeg({ quality: 92 })
        .toBuffer()
    return { cropped, ...box, outputMime: 'image/jpeg' }
}

// ── Helpers ffmpeg ────────────────────────────────────────────────────────────
function tmpFile(ext) {
    return path.join(os.tmpdir(), `cropbox_${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`)
}

function cleanup(...files) {
    for (const f of files) {
        try { if (f && fs.existsSync(f)) fs.unlinkSync(f) } catch {}
    }
}

// Extract frame pertama dari video/gif sebagai PNG
async function extractFirstFrame(inputPath) {
    const outPath = tmpFile('.png')
    await execFileAsync('ffmpeg', [
        '-y', '-i', inputPath,
        '-vframes', '1',
        '-f', 'image2', outPath
    ])
    return outPath
}

// Crop video/gif pakai ffmpeg crop filter
async function cropVideoFfmpeg(inputPath, box, outputExt) {
    const outPath = tmpFile(outputExt)
    // crop=w:h:x:y
    const cropFilter = `crop=${box.w}:${box.h}:${box.left}:${box.top}`

    if (outputExt === '.gif') {
        // Render ke gif via palette
        const palettePath = tmpFile('.png')
        try {
            await execFileAsync('ffmpeg', [
                '-y', '-i', inputPath,
                '-vf', `${cropFilter},palettegen`,
                palettePath
            ])
            await execFileAsync('ffmpeg', [
                '-y', '-i', inputPath, '-i', palettePath,
                '-lavfi', `${cropFilter}[x];[x][1:v]paletteuse`,
                outPath
            ])
        } finally {
            cleanup(palettePath)
        }
    } else {
        // MP4
        await execFileAsync('ffmpeg', [
            '-y', '-i', inputPath,
            '-vf', cropFilter,
            '-c:v', 'libx264', '-crf', '23', '-preset', 'fast',
            '-c:a', 'copy',
            outPath
        ])
    }

    return outPath
}

// ── Crop video / gif / animated sticker ──────────────────────────────────────
async function cropAnimated(buffer, outputExt) {
    const inputPath = tmpFile(outputExt === '.gif' ? '.gif' : '.mp4')
    fs.writeFileSync(inputPath, buffer)

    let framePath = null
    let outPath = null

    try {
        // Deteksi box dari frame pertama
        framePath = await extractFirstFrame(inputPath)
        const frameBuf = fs.readFileSync(framePath)
        const box = await detectBox(frameBuf)

        // Crop semua frame
        outPath = await cropVideoFfmpeg(inputPath, box, outputExt)
        const cropped = fs.readFileSync(outPath)

        return {
            cropped,
            ...box,
            outputMime: outputExt === '.gif' ? 'image/gif' : 'video/mp4'
        }
    } finally {
        cleanup(inputPath, framePath, outPath)
    }
}

// ── Handler ───────────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const prefix = m.prefix || '.'
    const target = m.quoted || m
    const mediaType = detectMediaType(target)

    if (!mediaType) {
        return m.reply(
            `✂️ *ᴄʀᴏᴘ ʙᴏx* ⭐\n\n` +
            `> Reply atau kirim media dengan kotak hijau, いつき～なかの✨ crop bagian dalamnya~ 🌸\n\n` +
            `╭─❖ 「 📋 ᴄᴀʀᴀ ᴘᴀᴋᴀɪ 」\n` +
            `┃ ◦ Gambar kotak hijau di foto/video (pakai fitur annotasi WA)\n` +
            `┃ ◦ Reply medianya dengan \`${prefix}cropbox\`\n` +
            `┃ ◦ Support: foto, stiker, gif, video\n` +
            `╰─❖`
        )
    }

    await m.react('✂️')

    try {
        const buffer = await target.download()
        if (!buffer?.length) throw new Error('Gagal mengunduh media')

        let result
        switch (mediaType) {
            case 'image':
            case 'sticker-static':
                result = await cropImage(buffer)
                break
            case 'gif':
            case 'sticker-animated':
                result = await cropAnimated(buffer, '.gif')
                break
            case 'video':
                result = await cropAnimated(buffer, '.mp4')
                break
            default:
                throw new Error('Format media tidak didukung')
        }

        const { cropped, w, h, boxW, boxH, outputMime } = result

        // Deteksi apakah hasil crop terlalu besar (kemungkinan gambar kena compress WA)
        const { width: imgW, height: imgH } = await sharp(buffer).metadata()
        const cropRatio = (w * h) / (imgW * imgH)
        const tooLarge = cropRatio > 0.75

        const caption =
            `✂️ *ᴄʀᴏᴘ ʙᴏx* ⭐\n\n` +
            `╭─❖ 「 📐 ɪɴꜰᴏ 」\n` +
            `┃ ◦ Tipe      : ${mediaType}\n` +
            `┃ ◦ Box       : ${boxW} × ${boxH} px\n` +
            `┃ ◦ Hasil     : ${w} × ${h} px\n` +
            `┃ ◦ Akurasi   : ${(cropRatio * 100).toFixed(1)}% dari gambar asli\n` +
            (tooLarge ? `┃ ◦ ⚠️ Status  : Crop terlalu besar\n` : '') +
            `╰─❖\n\n` +
            (tooLarge
                ? `> ⚠️ Hasil crop terlalu besar — kemungkinan gambar dikompres WA sehingga kotak jadi melebar.\n> Coba kirim ulang gambarnya *sebagai dokumen* (📎 → Dokumen) biar tidak dikompres~ 💖\n\n`
                : `> Ini dia bagian dalamnya~ ✨👑\n`) +
            `「いつき～なかの✨」`

        if (outputMime === 'video/mp4') {
            await sock.sendMessage(m.chat, {
                video: cropped,
                caption,
            }, { quoted: m })
        } else if (outputMime === 'image/gif') {
            await sock.sendMessage(m.chat, {
                video: cropped,
                gifPlayback: true,
                caption,
            }, { quoted: m })
        } else {
            await sock.sendMessage(m.chat, {
                image: cropped,
                caption,
            }, { quoted: m })
        }

        await m.react('✅')
    } catch (err) {
        console.error('[cropbox] Error:', err)
        await m.react('❌')
        return m.reply(
            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ* 💫\n\n` +
            `> ${err.message}\n\n` +
            `> Pastiin kotaknya warna hijau terang ya~ 💖`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}