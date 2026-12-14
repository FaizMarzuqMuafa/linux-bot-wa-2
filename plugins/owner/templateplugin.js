// ============================================================
// PLUGIN: templateplugin
// Fungsi: generate boilerplate/template lengkap buat bikin plugin baru
// Owner only
//
// Pemakaian:
//   .templateplugin                              -> template standar (WM Itsuki)
//   .templateplugin tiktok                       -> nama plugin langsung terisi
//   .templateplugin tiktok wm Budi | github.com/budi/repo
//                                                -> + blok WM pembuat asli (opsional)
// Kalau gak pakai "wm", blok kredit asli TIDAK ditambahkan.
// ============================================================

const config = require('../../config')
const { extendSocket } = require('../../src/lib/sockHelper.js')

const AUTHOR = 'HsnAi™'

const pluginConfig = {
    name: 'templateplugin',
    alias: ['tplplugin', 'plugin-template', 'tpp', 'tpg'],
    category: 'owner',
    description: 'Generate plugin template (Owner Only)',
    usage: '.templateplugin [nama] [wm Pembuat | Sumber]',
    example: '.templateplugin tiktok wm Budi | github.com/budi/repo',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true
}

const SMALL = {
    a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ғ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ',
    k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 's', t: 'ᴛ',
    u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
}

function toSmallCaps(str) {
    return String(str).toLowerCase().split('').map(c => SMALL[c] || c).join('')
}

function cleanComment(str) {
    return String(str).replace(/\*\//g, '* /').replace(/[\r\n]+/g, ' ').trim()
}

async function handler(m, { sock }) {
    // Gate paling awal: hanya owner yang boleh menggunakan command
    if (!config.isOwner(m.sender)) {
        return m.reply(
            `🎤 *ʙᴀᴄᴋsᴛᴀɢᴇ ᴏɴʟʏ~*\n\n` +
            `> Maaf yaa, ruang ganti ini khusus staff いつき～なかの✨ doang~ 🎀\n` +
            `> Bukan buat penonton~ ✨`
        )
    }

    // Pastikan sendCodeitsuki tersedia
    if (typeof sock.sendCodeitsuki !== 'function') {
        extendSocket(sock)
    }

    // ============================================================
    // PARSE ARGUMEN: [nama] [wm Pembuat | Sumber]
    // ============================================================
    const raw = (m.text || '').trim()
    const prefix = m.prefix || '.'
    let rest = raw
    let wmRaw = null

    const wmMatch = raw.match(/(?:^|\s)wm(?:\s+([\s\S]*))?$/i)
    if (wmMatch) {
        wmRaw = (wmMatch[1] || '').trim()
        rest = raw.slice(0, wmMatch.index).trim()

        if (!wmRaw) {
            return m.reply(
                `🔖 *ᴡᴍ ᴀsʟɪ* ✨\n\n` +
                `> いつき～なかの✨ butuh nama pembuat aslinya dulu dong~ ✨\n\n` +
                `> ${prefix}templateplugin <nama> wm <Pembuat> | <Sumber>\n\n` +
                `*ᴄᴏɴᴛᴏʜ:*\n` +
                `> ${prefix}templateplugin tiktok wm Budi | github.com/budi/repo\n\n` +
                `> Sumber boleh dikosongin. Kalau gak ada WM asli, gak usah pakai \`wm\` ya~`
            )
        }
    }

    const PLUGIN = (rest.split(/\s+/)[0] || 'example').toLowerCase().replace(/[^a-z0-9]/g, '') || 'example'
    const PLUGIN_SC = toSmallCaps(PLUGIN)
    const TODAY = new Date().toISOString().slice(0, 10)

    // Blok WM pembuat asli (hanya ada kalau user ngasih "wm")
    let ORIGINAL_WM = ''
    if (wmRaw) {
        const [wmBy, wmSrc] = wmRaw.split('|').map(s => cleanComment(s || ''))
        ORIGINAL_WM =
            `\n╭┈┈⬡「 🔖 ᴏʀɪɢɪɴᴀʟ ᴡᴍ 」\n` +
            `┊ ✧ Original By : ${wmBy || '-'}\n` +
            (wmSrc ? `┊ ✧ Source      : ${wmSrc}\n` : '') +
            `┊ ✧ Adapted For : Itsuki Bot (CJS)\n` +
            `┊ ✧ Adapted By  : ${AUTHOR}\n` +
            `┊ ⚠ Kredit pembuat asli jangan dihapus\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n`
    }

    // ============================================================
    // TEMPLATE PLUGIN
    // Catatan: isi template TIDAK boleh pakai backtick atau "dollar-kurung-kurawal",
    // karena dibungkus String.raw. Makanya kode di dalamnya pakai string biasa + '\n'.
    // ============================================================
    const template = String.raw`/**
╭┈┈⬡「  Itsuki Nakano MD 」
┊ ✧ Name     : ${PLUGIN}
┊ ✧ Category : general
┊ ✧ Author   : ${AUTHOR}
┊ ✧ Version  : 1.0.0
┊ ✧ Created  : ${TODAY}
┊ ✧ Base     : Itsuki Bot (CJS)
╰┈┈┈┈┈┈┈┈⬡
${ORIGINAL_WM}**/

// ============================================================
// CHECKLIST ADAPTASI (kalau plugin ini dari bot lain / ESM)
// - import X from 'x'               -> const X = require('x')
// - export default handler          -> module.exports = { config: pluginConfig, handler }
// - handler.command / help / tags   -> pluginConfig (name, alias, category)
// - (m, { conn, text, usedPrefix }) -> (m, { sock }) ; prefix pakai m.prefix
// - conn.sendMessage / conn.reply   -> sock.sendMessage / m.reply
// - m.reply(txt, null, { ... })     -> m.reply(txt, { ... })  (cuma 2 argumen)
// - ubah teks balasan ke gaya Itsuki (nada idol, "いつき～なかの✨", "ya~", 🎤✨)
// - jangan hapus kredit pembuat asli di header
// ============================================================

// require dependency yang dibutuhin plugin ini.
// config wajib di-require kalau butuh akses ke isOwner(), prefix, dll
const config = require('../../config')
// const { db } = require('../../src/lib/database') // sesuaikan dengan export database.js

// ============================================================
// pluginConfig = metadata plugin, dipakai handler.js buat registrasi command
// ============================================================
const pluginConfig = {
    name: '${PLUGIN}',            // nama internal plugin (unik)
    alias: [],                    // alias/command tambahan
    category: 'general',          // kategori menu/help
    description: 'Deskripsi singkat plugin',
    usage: '.${PLUGIN} <args>',   // format penggunaan
    example: '.${PLUGIN} halo',   // contoh penggunaan
    isOwner: false,               // true kalau hanya owner
    isPremium: false,             // true kalau butuh premium
    isGroup: false,               // true kalau hanya grup
    isPrivate: false,             // true kalau hanya private chat
    isAdmin: false,               // true kalau pengguna harus admin grup (khusus grup)
    isBotAdmin: false,            // true kalau bot harus admin grup (khusus grup)
    cooldown: 3,                  // cooldown dalam detik
    energi: 1,                    // biaya energi
    isEnabled: true               // status plugin
}

// ============================================================
// KONSTANTA & HELPER
// ============================================================
const TIMEOUT_MS = 30000

const sleep = ms => new Promise(r => setTimeout(r, ms))

const isUrl = s => /^https?:\/\/[^\s]+$/i.test(s || '')

// Guard timeout keras (axios timeout sering gagal kalau server nge-hang di TCP)
function withTimeout(promise, ms, label) {
    let t
    const timer = new Promise((_, rej) => {
        t = setTimeout(() => rej(new Error((label || 'proses') + ' timeout')), ms)
    })
    return Promise.race([promise, timer]).finally(() => clearTimeout(t))
}

// ============================================================
// HANDLER UTAMA
// m    = objek pesan
// sock = instance socket Baileys
// ============================================================
async function handler(m, ctx) {
    const { sock } = ctx
    const prefix = m.prefix || '.'

    // Ambil teks & argumen (dengan fallback biar aman di semua versi handler)
    const text = String(ctx.text ?? m.text ?? '').trim()
    const args = Array.isArray(ctx.args) ? ctx.args : (text ? text.split(/\s+/) : [])

    // Deteksi media: dari pesan langsung atau dari pesan yang di-reply
    const q = m.quoted || m
    const mime = String((q.msg || q).mimetype || q.mimetype || '')
    const isImage = /^image\//.test(mime)
    const isVideo = /^video\//.test(mime)
    const isAudio = /^audio\//.test(mime)
    const hasMedia = isImage || isVideo || isAudio

    // Kalau tidak ada argumen (dan tidak ada media)
    if (!text && !hasMedia) {
        return m.reply(
            '📦 *${PLUGIN_SC}* 🎤\n\n' +
            '> いつき～なかの✨ butuh input dulu dong~ ✨\n\n' +
            '> ' + prefix + '${PLUGIN} <args>\n\n' +
            '*ᴄᴏɴᴛᴏʜ:*\n' +
            '> ' + prefix + '${PLUGIN} halo'
        )
    }

    // Reaksi processing
    await m.react('🕕')

    try {
        // ============================
        // TARUH LOGIC UTAMA DI SINI
        // ============================

        // Download media (kalau ada)
        let buffer = null
        if (hasMedia && typeof q.download === 'function') {
            buffer = await withTimeout(q.download(), TIMEOUT_MS, 'download media')
        }

        // Validasi URL (kalau plugin nerima link)
        // if (!isUrl(args[0])) throw new Error('Link tidak valid')

        // Contoh pemakaian lain (hapus yang gak dipakai):
        // await sock.sendMessage(m.chat, { image: buffer, caption: 'Nih~' }, { quoted: m })
        // await sock.sendMessage(m.chat, { video: buffer, caption: 'Nih~' }, { quoted: m })
        // await sock.sendImageAsSticker(m.chat, buffer, m, { packname: 'Itsuki', author: 'いつき～なかの✨' })
        // await m.reply('Halo @' + m.sender.split('@')[0], { mentions: [m.sender] })
        // const meta = m.groupMetadata // info grup (khusus di grup)
        //
        // Database (sesuaikan dengan pola database.js):
        // const grup = db.getGroup(m.chat)
        // db.setGroup(m.chat, { ...grup, fiturku: true })
        // db.getAllUsers() balikin plain object -> pakai Object.values(), bukan .filter()

        const hasil = 'いつき～なかの✨ udah proses: ' + (text || mime)

        await m.react('✅')

        return m.reply(
            '✅ *ʙᴇʀʜᴀsɪʟ~* 🎤✨\n\n' +
            '> ' + hasil
        )
    } catch (error) {
        // Log error untuk debugging (jangan tampilkan stack trace ke user)
        console.error('[${PLUGIN}] Error:', error)

        await m.react('❌')

        return m.reply(
            '❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n' +
            '> ' + error.message + '\n\n' +
            '> Coba lagi ya, いつき～なかの✨ janji next take bakal lebih bagus~'
        )
    }
}

// ============================================================
// OPSIONAL: answerHandler / confirmAnswerHandler
// Buat plugin yang nunggu jawaban lanjutan (game, sesi, konfirmasi).
// Kalau dipakai: export di bawah DAN daftarin di src/handler.js
// (array gamePlugins + dispatch di handleSmartTriggers).
// Sesuaikan signature dengan plugin game yang sudah ada.
//
// async function answerHandler(m, { sock }) {
//     // logic jawaban
// }
// ============================================================

// Wajib export config dan handler
module.exports = {
    config: pluginConfig,
    handler
    // , answerHandler
    // , confirmAnswerHandler
}
`

    // ============================================================
    // KIRIM TEMPLATE DENGAN sendCodeitsuki
    // ============================================================
    return sock.sendCodeitsuki(
        m.chat,
        template,
        'javascript',
        m,
        {
            header: '📦 ᴘʟᴜɢɪɴ ᴛᴇᴍᴘʟᴀᴛᴇ 🎤',
            footer:
                `🎀 ᴘᴇsᴀɴ ᴅᴀʀɪ ᴀɪ\n\n` +
                `> Copy-paste terus rename sesuai kebutuhan\n` +
                `> Ganti name, alias, category, description ya\n` +
                `> Adaptasi punya orang? ${prefix}templateplugin <nama> wm <Pembuat> | <Sumber>\n` +
                `> Ganbatte bikin plugin barunya! ⭐`
        }
    )
}

module.exports = {
    config: pluginConfig,
    handler
}