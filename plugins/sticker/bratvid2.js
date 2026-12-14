const { vamxGet } = require('../../src/lib/vamx')
const axios = require('axios')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')
const { promisify } = require('util')
const config = require('../../config')
const { addExifToWebp } = require('../../src/lib/exif')

const execFileAsync = promisify(execFile)

const pluginConfig = {
    name: 'bratvid2',
    alias: ['bratv2'],
    category: 'sticker',
    description: 'Generate brat video v2',
    usage: '.bratvid2 <text>',
    example: '.bratvid2 hello world',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const MAX_SIZE = 500 * 1024 // batas stiker WA

// Urutan kompres: turunin resolusi + fps + quality sampai <= 500KB
const ATTEMPTS = [
    { quality: 50, fps: 15, scale: 512 },
    { quality: 70, fps: 10, scale: 384 },
    { quality: 80, fps: 8,  scale: 256 },
    { quality: 90, fps: 6,  scale: 256 },
    { quality: 95, fps: 4,  scale: 192 }
]

function getFfmpegPath() {
    try {
        return require('@ffmpeg-installer/ffmpeg').path
    } catch {
        return 'ffmpeg'
    }
}

// Download video dari API + validasi biar errornya jelas
// (bukan error ffmpeg yang membingungkan kalau API balikin JSON/HTML)
async function downloadVideo(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 60000,
        validateStatus: () => true,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    })

    if (res.status !== 200) {
        throw new Error(`API brat balikin status ${res.status}`)
    }

    const buffer = Buffer.from(res.data)
    const head = buffer.slice(0, 1).toString()
    if (buffer.length < 1000 || head === '{' || head === '<') {
        throw new Error('API brat tidak mengembalikan video yang valid')
    }
    return buffer
}

// Convert video -> animated webp. Semua file kerja ada di folder privat
// os.tmpdir() (BUKAN process.cwd()/tmp), karena tempCleaner.js dan backup.js
// menghapus semua isi tmp/ — file input bisa hilang di tengah proses ffmpeg.
async function videoToStickerWebp(buffer) {
    const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bratvid2-'))
    const inputPath = path.join(workDir, 'input.mp4')
    const ffmpegPath = getFfmpegPath()

    try {
        fs.writeFileSync(inputPath, buffer)

        let result = null
        for (let i = 0; i < ATTEMPTS.length; i++) {
            const { quality, fps, scale } = ATTEMPTS[i]
            const outputPath = path.join(workDir, `output_q${quality}.webp`)

            await execFileAsync(ffmpegPath, [
                '-y',
                '-t', '10',
                '-i', inputPath,
                '-vcodec', 'libwebp_anim',
                '-vf', `fps=${fps},scale='min(${scale},iw)':'min(${scale},ih)':force_original_aspect_ratio=decrease,pad=${scale}:${scale}:(ow-iw)/2:(oh-ih)/2:color=0x00000000,setsar=1`,
                '-loop', '0',
                '-preset', 'default',
                '-an',
                '-vsync', '0',
                '-pix_fmt', 'yuva420p',
                '-q:v', String(quality),
                outputPath
            ], { timeout: 60000, maxBuffer: 1024 * 1024 * 50 })

            if (!fs.existsSync(outputPath) || fs.statSync(outputPath).size < 100) {
                throw new Error('Hasil konversi kosong')
            }
            result = fs.readFileSync(outputPath)
            if (result.length <= MAX_SIZE) break
        }

        return result
    } finally {
        try { fs.rmSync(workDir, { recursive: true, force: true }) } catch {}
    }
}

async function handler(m, { sock }) {
    const text = m.args.join(' ')
    
    if (!text) {
        return m.reply(`🎬 *ʙʀᴀᴛ ᴠɪᴅᴇᴏ ᴠ2*\n\n> Masukkan teks\n\n\`Contoh: ${m.prefix}bratvid2 hello world\``)
    }
    
    m.react('🕕')
    
    try {
        const bratResult = await vamxGet('/api/v1/canvas/bratvid', { text })
        const video = await downloadVideo(bratResult.url)
        let webp = await videoToStickerWebp(video)

        try {
            webp = await addExifToWebp(webp, {
                packname: config.sticker.packname,
                author: config.sticker.author
            })
        } catch (e) {
            console.log('[bratvid2] EXIF error:', e.message)
        }

        await sock.sendMessage(m.chat, {
            sticker: webp,
            contextInfo: {
                isForwarded: true,
                forwardingScore: 999
            }
        }, { quoted: m })

        m.react('✅')
    } catch (error) {
        console.error('[bratvid2] Error:', error)
        m.react('❌')
        m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai udah coba yang terbaik tapi gagal juga... coba lagi nanti ya~ 🌸_`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}