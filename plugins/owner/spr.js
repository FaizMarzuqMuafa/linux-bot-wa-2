/**
✧ Name    : spr
✧ Category: owner
✧ Mode    : -tag / -pp / -kontak / -teks / -nama / -khusus / -randomtag
✧ Creator : HsnAi™
**/

const config = require('../../config')
const b = require('@whiskeysockets/baileys')
const sPR = require('../../src/lib/sPR.js')
const { getDatabase } = require('../../src/lib/database')
const fs = require('fs')
const path = require('path')
const { exec } = require('child_process')
const { promisify } = require('util')
const execAsync = promisify(exec)

const {
    encodeWAMessage,
    generateMessageIDV2,
    jidDecode,
    jidNormalizedUser,
    prepareWAMessageMedia
} = b

const pluginConfig = {
    name: 'spr',
    alias: ['sbpr'],
    category: 'owner',
    description:
        'Send Per Recipient dengan tag, PP, kontak, teks, nama, pesan khusus, filter admin, limit target, delay, dan random teks.',
    usage:
    '.spr -tag | ' +
    '.spr -pp | ' +
    '.spr -kontak | ' +
    '.spr -nama | ' +
    '.spr -teks <teks> | ' +
    '.spr -khusus <target...> <teks> | ' +
    '.spr -randomtag [teks] | ' +
    '.spr -admin <mode> | ' +
    '.spr -nonadmin <mode> | ' +
    '.spr -limit <jumlah> <mode> | ' +
    '.spr -delay <detik> <mode> | ' +
    '.spr -random -teks <teks1>|<teks2>',
    example:
    '.spr -tag\n' +
    '.spr -pp\n' +
    '.spr -kontak\n' +
    '.spr -nama\n' +
    '.spr -teks Halo @tag\n' +
    '.spr -randomtag\n' +
    '.spr -randomtag Halo @tag apa kabar\n' +
    '.spr -khusus @user1 @user2 Halo kalian\n' +
    '.spr -admin -tag\n' +
    '.spr -nonadmin -teks Halo @tag\n' +
    '.spr -limit 5 -tag\n' +
    '.spr -delay 2 -tag\n' +
    '.spr -random -teks Halo @tag|Hai @tag|Yo @tag',
    isOwner: true,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

const ppCache = new Map()

async function getPPMessage(sock, jid) {
    if (ppCache.has(jid)) return ppCache.get(jid)

    try {
        let ppUrl = null

        try {
            ppUrl = await sock.profilePictureUrl(jid, 'image')
        } catch (_) {}

        if (!ppUrl && jid?.endsWith('@lid')) {
            try {
                const pn = await sock.signalRepository?.lidMapping?.getPNForLID(jid)
                if (pn) {
                    ppUrl = await sock.profilePictureUrl(pn, 'image').catch(() => null)
                }
            } catch (_) {}
        }

        if (!ppUrl) return null

        const response = await fetch(ppUrl)
        if (!response.ok) return null

        const buffer = Buffer.from(await response.arrayBuffer())
        if (!buffer.length) return null

        const media = await prepareWAMessageMedia(
            { image: buffer },
            { upload: sock.waUploadToServer }
        )

        const imageMessage = media?.imageMessage
        if (!imageMessage) return null

        ppCache.set(jid, imageMessage)

        if (ppCache.size > 100) {
            const firstKey = ppCache.keys().next().value
            ppCache.delete(firstKey)
        }

        return imageMessage
    } catch (error) {
        console.error(
            `[SPR] Gagal mengambil PP ${jid}:`,
            error?.message || error
        )
        return null
    }
}

function escapeVCard(value) {
    return String(value || '')
        .replace(/\\/g, '\\\\')
        .replace(/\n/g, '\\n')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
}

async function getParticipantIdentity(sock, participant) {
    const lid = participant?.id?.endsWith('@lid')
        ? participant.id
        : null

    const pn = participant?.jid?.endsWith('@s.whatsapp.net')
        ? participant.jid
        : null

    return { pn, lid }
}

async function createContactMessage(sock, participant) {
    const targetJid = participant?.id
    if (!targetJid) return null

    const identity = await getParticipantIdentity(sock, participant)
    const pn = identity.pn
    const lid = identity.lid

    if (!pn) {
        console.log('[SPR] PN tidak ditemukan:', targetJid)
        return null
    }

    const phoneUser =
        jidDecode(pn)?.user ||
        pn.split('@')[0]

    if (!phoneUser) return null

    const name = String(
        participant?.notify ||
        participant?.name ||
        participant?.verifiedName ||
        phoneUser
    ).trim() || phoneUser

    const safeName = escapeVCard(name)

    let vcard =
        'BEGIN:VCARD\n' +
        'VERSION:3.0\n' +
        `N:;${safeName};;;\n` +
        `FN:${safeName}\n` +
        `item1.TEL;waid=${phoneUser}:+${phoneUser}\n` +
        'item1.X-ABLabel:Telepon\n'

    if (lid) {
        const lidUser =
            jidDecode(lid)?.user ||
            lid.split('@')[0]

        if (lidUser) {
            vcard += `X-WA-LID:${lidUser}\n`
        }
    }

    vcard += 'END:VCARD'

    return {
        contactMessage: {
            displayName: name,
            vcard
        }
    }
}

async function getParticipantName(sock, participant, groupJid) {
    const db = getDatabase()
    const pId = participant?.id
    const pJid = participant?.jid

    // 1. CEK DATABASE BOT DULU (user.name / user.regName)
    const searchIds = [pId, pJid].filter(Boolean)
    for (const id of searchIds) {
        try {
            const user = db.getUser(id)
            if (user) {
                if (user.regName && user.regName.trim() !== '') return user.regName
                if (user.name && user.name.trim() !== '') return user.name
            }
        } catch (_) {}
    }

    // 2. Cek metadata grup (Push Name)
    let name = participant?.notify || participant?.name || participant?.verifiedName
    if (name && !/^\+?[0-9]+$/.test(name.replace(/\s+/g, ''))) return name

    // 3. Dapatkan Nomor HP Asli (PN) dari LID
    let pn = pJid
    if (!pn && pId?.endsWith('@lid')) {
        pn = await sock.signalRepository?.lidMapping?.getPNForLID(pId).catch(() => null)
    }

    // 4. Tembak fungsi bawaan bot
    if (typeof sock.getName === 'function') {
        const getNameResult = await sock.getName(pn || pId || pJid, groupJid).catch(() => null)
        if (getNameResult && !/^\+?[0-9]+$/.test(getNameResult.replace(/\s+/g, ''))) {
            return getNameResult
        }
    }

    // 5. Jika semua buntu, baru tampilkan 'Kak'
    return 'Kak'
}

function collectIds(jid) {
    const ids = new Set()
    if (!jid) return ids

    try {
        ids.add(jidNormalizedUser(jid))
    } catch (_) {}

    try {
        const decoded = jidDecode(jid)
        if (decoded?.user) ids.add(decoded.user)
    } catch (_) {}

    return ids
}

function addIds(targetSet, jid) {
    if (!jid) return

    for (const id of collectIds(jid)) {
        targetSet.add(id)
    }
}

async function resolveTarget(sock, targetInput, mentionedJid = []) {
    let inputJid = null

    if (mentionedJid?.length) {
        inputJid = mentionedJid[0]
    }

    if (!inputJid && targetInput?.includes('@')) {
        inputJid = targetInput
    }

    if (!inputJid) {
        const number = String(targetInput || '').replace(/\D/g, '')

        if (number) {
            inputJid = `${number}@s.whatsapp.net`
        }
    }

    if (!inputJid) return null

    const targetIds = new Set()

    addIds(targetIds, inputJid)

    if (inputJid.endsWith('@s.whatsapp.net')) {
        try {
            const lid =
                await sock.signalRepository
                    ?.lidMapping
                    ?.getLIDForPN(inputJid)

            if (lid) {
                addIds(targetIds, lid)
            }
        } catch (_) {}
    }

    if (inputJid.endsWith('@lid')) {
        try {
            const pn =
                await sock.signalRepository
                    ?.lidMapping
                    ?.getPNForLID(inputJid)

            if (pn) {
                addIds(targetIds, pn)
            }
        } catch (_) {}
    }

    return {
        inputJid,
        targetIds
    }
}

async function findTargetParticipant(sock, participants, targetInfo) {
    if (!targetInfo) return null

    const { inputJid, targetIds } = targetInfo

    for (const participant of participants) {
        if (!participant) continue

        const candidateIds = new Set()

        if (participant.id) {
            addIds(candidateIds, participant.id)
        }

        if (participant.jid) {
            addIds(candidateIds, participant.jid)
        }

        if (participant.id?.endsWith('@lid')) {
            try {
                const pn =
                    await sock.signalRepository
                        ?.lidMapping
                        ?.getPNForLID(participant.id)

                if (pn) {
                    addIds(candidateIds, pn)
                }
            } catch (_) {}
        }

        if (participant.jid?.endsWith('@s.whatsapp.net')) {
            try {
                const lid =
                    await sock.signalRepository
                        ?.lidMapping
                        ?.getLIDForPN(participant.jid)

                if (lid) {
                    addIds(candidateIds, lid)
                }
            } catch (_) {}
        }

        const matched = [...targetIds].some(id =>
            candidateIds.has(id)
        )

        if (matched) {
            console.log('[SPR KHUSUS] MATCH:', {
                inputJid,
                participantId: participant.id,
                participantJid: participant.jid
            })

            return participant
        }
    }

    return null
}

function getQuotedMessage(m) {
    return (
        m.message?.extendedTextMessage?.contextInfo?.quotedMessage ||
        m.quoted?.message ||
        null
    )
}

function getQuotedKey(m) {
    if (!m.quoted) return null

    return {
        remoteJid:
            m.quoted.chat ||
            m.chat,

        fromMe:
            !!m.quoted.fromMe,

        id:
            m.quoted.id,

        participant:
            m.quoted.sender ||
            m.quoted.participant
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

function parseSPROptions(args) {
    const options = {
        adminOnly: false,
        nonAdminOnly: false,
        limit: null,
        delay: 0,
        random: false
    }

    const cleaned = []

    for (let i = 0; i < args.length; i++) {
        const arg = String(args[i] || '')
        const lower = arg.toLowerCase()

        if (lower === '-admin') {
            options.adminOnly = true
            continue
        }

        if (lower === '-nonadmin') {
            options.nonAdminOnly = true
            continue
        }

        if (lower === '-limit') {
            const value = Number(args[i + 1])

            if (
                !Number.isInteger(value) ||
                value < 1
            ) {
                throw new Error(
                    'Nilai -limit harus berupa angka minimal 1.'
                )
            }

            options.limit = value
            i++
            continue
        }

        if (lower === '-delay') {
            const value = Number(args[i + 1])

            if (
                !Number.isFinite(value) ||
                value < 0
            ) {
                throw new Error(
                    'Nilai -delay harus berupa angka 0 atau lebih.'
                )
            }

            options.delay = value
            i++
            continue
        }

        if (lower === '-random') {
            options.random = true
            continue
        }

        cleaned.push(arg)
    }

    if (
        options.adminOnly &&
        options.nonAdminOnly
    ) {
        throw new Error(
            '-admin dan -nonadmin tidak bisa digunakan bersamaan.'
        )
    }

    return {
        options,
        args: cleaned
    }
}

function isAdminParticipant(participant) {
    return (
        participant?.admin === 'admin' ||
        participant?.admin === 'superadmin'
    )
}

function randomItem(array) {
    if (!Array.isArray(array) || !array.length) {
        return null
    }

    return array[
        Math.floor(Math.random() * array.length)
    ]
}

function parseRandomTemplates(value) {
    return String(value || '')
        .split('|')
        .map(x => x.trim())
        .filter(Boolean)
}

function getSPRText(text, mode) {
    const match = String(text || '').match(
        new RegExp(`^${mode}\\s+(.+)$`, 'is')
    )

    return match?.[1]?.trim() || ''
}

function shuffleArray(array) {
    const result = [...array]

    for (let i = result.length - 1; i > 0; i--) {
        const j =
            Math.floor(
                Math.random() * (i + 1)
            )

        ;[result[i], result[j]] =
            [result[j], result[i]]
    }

    return result
}

function pickRandomOtherParticipant(participants, currentId) {
    const pool = participants.filter(p => p?.id && p.id !== currentId)
    if (!pool.length) return null
    return pool[Math.floor(Math.random() * pool.length)]
}

// TAMBAHKAN DI SINI
function parseSpintax(text) {
    return text.replace(/\{([^{}]+)\}/g, (match, options) => {
        const arr = options.split('|');
        return arr[Math.floor(Math.random() * arr.length)];
    });
}
// ===============

async function getRandomSticker(kategori = 'neko') {
    let inputPath = null;
    let outputPath = null;
    try {
        // 1. Ambil URL dari API
        const url = `https://nekos.best/api/v2/${kategori}`
        const res = await fetch(url)
        const data = await res.json()
        
        if (!data.results || !data.results[0]) return null
        const imageUrl = data.results[0].url
        
        // 2. Download gambarnya
        const imgRes = await fetch(imageUrl)
        const buffer = Buffer.from(await imgRes.arrayBuffer())
        
        // 3. Siapkan folder temp
        const tempDir = path.join(process.cwd(), 'temp')
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
        
        const id = Date.now() + Math.floor(Math.random() * 1000)
        // Nekos.best ngasih file .gif, jadi kita simpan sebagai .gif
        inputPath = path.join(tempDir, `spr_in_${id}.gif`) 
        outputPath = path.join(tempDir, `spr_out_${id}.webp`)
        
        fs.writeFileSync(inputPath, buffer)
        
        // 4. Konversi ke WebP pakai FFmpeg (sama seperti di sticker.js Tuan)
        const cmd = `ffmpeg -hide_banner -loglevel error -y -i "${inputPath}" -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000" -c:v libwebp -lossless 1 -q:v 75 -preset default -loop 0 -an -vsync 0 "${outputPath}"`
        await execAsync(cmd)
        
        if (!fs.existsSync(outputPath)) return null
        
        // 5. Baca hasilnya
        const webpBuffer = fs.readFileSync(outputPath)
        return webpBuffer
    } catch (e) {
        console.error('[SPR STICKER] Gagal convert:', e.message)
        return null
    } finally {
        // Bersihkan file temp
        try { if (inputPath && fs.existsSync(inputPath)) fs.unlinkSync(inputPath) } catch {}
        try { if (outputPath && fs.existsSync(outputPath)) fs.unlinkSync(outputPath) } catch {}
    }
}

async function handler(m, { sock }) {
    if (!m.isGroup) {
        return m.reply(
            `❌ *ᴘᴇʀɪɴᴛᴀʜ ɪɴɪ ʜᴀɴʏᴀ ᴜɴᴛᴜᴋ ɢʀᴜᴘ~* 🎀`
        )
    }

    const text = m.text?.trim()

    if (!text) {
    return m.reply(
        `🎀 *sᴘʀ — sᴇɴᴅ ᴘᴇʀ ʀᴇᴄɪᴘɪᴇɴᴛ*\n\n` +

        `> Kirim pesan per-recipient dengan target, ` +
        `filter, delay, limit, dan variasi teks~ ✨\n\n` +

        `╭┈┈⬡「 🎤 *ᴍᴏᴅᴇ ᴜᴛᴀᴍᴀ* 」\n` +
        `┃\n` +

        `┃ 🏷️ *-tag*\n` +
        `┃ ┗ Mengirim tag berbeda untuk setiap anggota.\n` +
        `┃\n` +

        `┃ 🖼️ *-pp*\n` +
        `┃ ┗ Mengirim PP masing-masing anggota.\n` +
        `┃\n` +

        `┃ 👤 *-kontak*\n` +
        `┃ ┗ Mengirim kontak/vCard masing-masing anggota.\n` +
        `┃\n` +

        `┃ 📝 *-teks <teks>*\n` +
        `┃ ┗ Teks berbeda untuk setiap anggota.\n` +
        `┃ ┗ Wajib menggunakan *@tag* sebagai target.\n` +
        `┃\n` +
        
        `┃ 🎲 *-randomtag [teks]*\n` +
        `┃ ┗ Setiap device men-tag orang berbeda secara acak.\n` +
        `┃ ┗ Placeholder *@tag* wajib jika teks diisi.\n` +
        `┃ ┗ Tanpa teks = pakai default "Halo @tag! 👋".\n` +
        `┃\n` +

        `┃ 👤 *-nama*\n` +
        `┃ ┗ Menggunakan nama anggota dalam pesan.\n` +
        `┃\n` +
        
        `┃ 🖼️ *-sticker [kategori]*\n` +
        `┃ ┗ Kirim stiker acak dari API (tanpa API Key).\n` +
        `┃ ┗ Kategori: neko, hug, pat, kiss, dll.\n` +
        `┃\n` +
        
        `┃ 🎭 *-spintax <teks>*\n` +
        `┃ ┗ Teks acak pakai format {kata1|kata2}.\n` +
        `┃ ┗ Contoh: {Halo|Hai} @tag, {apa kabar|sehat?}\n` +
        `┃\n` +

        `┃ 🎯 *-khusus <target...> <teks>*\n` +
        `┃ ┗ Mengirim pesan hanya ke target tertentu.\n` +
        `┃ ┗ Mendukung *@user*, *@me*, dan *nomor manual*.\n` +
        `┃\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +

        `╭┈┈⬡「 🛡️ *ғɪʟᴛᴇʀ* 」\n` +
        `┃\n` +

        `┃ 👑 *-admin*\n` +
        `┃ ┗ Hanya memproses anggota yang admin.\n` +
        `┃\n` +

        `┃ 👥 *-nonadmin*\n` +
        `┃ ┗ Hanya memproses anggota non-admin.\n` +
        `┃\n` +

        `┃ 🔢 *-limit <jumlah>*\n` +
        `┃ ┗ Membatasi jumlah anggota yang diproses.\n` +
        `┃\n` +

        `╰┈┈┈┈┈┈┈┈⬡\n\n` +

        `╭┈┈⬡「 ⚙️ *ᴏᴘsɪ ᴘᴇɴɢɪʀɪᴍᴀɴ* 」\n` +
        `┃\n` +

        `┃ ⏱️ *-delay <detik>*\n` +
        `┃ ┗ Memberikan jeda antar pengiriman target.\n` +
        `┃\n` +

        `┃ 🎲 *-random*\n` +
        `┃ ┗ Memilih teks secara acak untuk setiap target.\n` +
        `┃ ┗ Khusus untuk mode *-teks*.\n` +
        `┃\n` +

        `╰┈┈┈┈┈┈┈┈⬡\n\n` +

        `╭┈┈⬡「 📚 *ᴄᴏɴᴛᴏʜ* 」\n` +
        `┃\n` +

        `┃ 🏷️ *Tag semua*\n` +
        `┃ ┗ ${m.prefix}spr -tag\n` +
        `┃\n` +

        `┃ 📝 *Teks per anggota*\n` +
        `┃ ┗ ${m.prefix}spr -teks Hai @tag\n` +
        `┃\n` +

        `┃ 🎲 *Random tag*\n` +
        `┃ ┗ ${m.prefix}spr -randomtag\n` +
        `┃ ┗ ${m.prefix}spr -randomtag Halo @tag apa kabar\n` +
        `┃\n` +

        `┃ 🎲 *Teks random*\n` +
        `┃ ┗ ${m.prefix}spr -random -teks Halo @tag|Hai @tag|Yo @tag\n` +
        `┃\n` +

        `┃ 👑 *Khusus admin*\n` +
        `┃ ┗ ${m.prefix}spr -admin -tag\n` +
        `┃\n` +

        `┃ 👥 *Khusus non-admin*\n` +
        `┃ ┗ ${m.prefix}spr -nonadmin -tag\n` +
        `┃\n` +

        `┃ 🔢 *Limit target*\n` +
        `┃ ┗ ${m.prefix}spr -limit 5 -tag\n` +
        `┃\n` +

        `┃ ⏱️ *Delay 2 detik*\n` +
        `┃ ┗ ${m.prefix}spr -delay 2 -tag\n` +
        `┃\n` +

        `┃ 🔥 *Gabungan opsi*\n` +
        `┃ ┗ ${m.prefix}spr -nonadmin -limit 10 -delay 2 -tag\n` +
        `┃\n` +

        `┃ 🎯 *Target khusus*\n` +
        `┃ ┗ ${m.prefix}spr -khusus @user1 @user2 Halo kalian\n` +
        `┃ ┗ ${m.prefix}spr -khusus 628123456789 Halo manual\n` +
        `┃\n` +

        `┃ 🙋 *Target diri sendiri*\n` +
        `┃ ┗ ${m.prefix}spr -khusus @me Halo untukku\n` +
        `┃\n` +

        `╰┈┈┈┈┈┈┈┈⬡\n\n` +

        `> 💡 *Tips:* Opsi seperti *-admin*, *-nonadmin*, ` +
        `*-limit*, dan *-delay* dapat digabung dengan mode utama.\n\n` +

        `> 🎀 *HsnAi™ — SPR*`
    )
}

    let args
let sprOptions

try {
    const parsed =
        parseSPROptions(
            text.split(/\s+/)
        )

    args = parsed.args
    sprOptions = parsed.options
} catch (error) {
    return m.reply(
        `❌ *ᴏᴘsɪ sᴘʀ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ~*\n\n` +
        `> ${error?.message || error}`
    )
}

if (!args.length) {
    return m.reply(
        `❌ *ᴍᴏᴅᴇ ʙᴇʟᴜᴍ ᴅɪᴘɪʟɪʜ~*`
    )
}

const mode = args[0].toLowerCase()

let randomTemplates = []

if (sprOptions.random) {
    if (mode !== '-teks') {
        return m.reply(
            `❌ *-random hanya bisa digunakan bersama -teks~*\n\n` +
            `Contoh:\n` +
            `> ${m.prefix}spr -random -teks Halo @tag|Hai @tag|Yo @tag`
        )
    }

    const randomText =
        getSPRText(
            text.replace(
                /-random\b/gi,
                ''
            ).trim(),
            '-teks'
        )

    randomTemplates =
        parseRandomTemplates(randomText)

    if (randomTemplates.length < 2) {
        return m.reply(
            `❌ *-random membutuhkan minimal 2 template~*\n\n` +
            `Pisahkan template menggunakan |.\n\n` +
            `Contoh:\n` +
            `> ${m.prefix}spr -random -teks Halo @tag|Hai @tag|Yo @tag`
        )
    }

    if (
        randomTemplates.some(
            template =>
                !/@tag/i.test(template)
        )
    ) {
        return m.reply(
            `❌ *Setiap template -random wajib mempunyai @tag~*`
        )
    }
}

    const validModes = [
    '-tag',
    '-pp',
    '-kontak',
    '-teks',
    '-nama',
    '-khusus',
    '-randomtag', 
    '-sticker',
    '-spintax',
    '-poll'
]

    if (!validModes.includes(mode)) {
        return m.reply(
    `❌ *ᴍᴏᴅᴇ ᴛɪᴅᴀᴋ ᴅɪᴋᴇɴᴀʟ~*\n\n` +
    `> ${m.prefix}spr -tag\n` +
    `> ${m.prefix}spr -pp\n` +
    `> ${m.prefix}spr -kontak\n` +
    `> ${m.prefix}spr -teks <teks>\n` +
    `> ${m.prefix}spr -randomtag [teks]\n` +
    `> ${m.prefix}spr -nama\n` +
    `> ${m.prefix}spr -khusus <target...> <teks>`
)
    }

    if (
        mode !== '-khusus' &&
        typeof sock.createParticipantNodes !== 'function'
    ) {
        throw new Error(
            'createParticipantNodes tidak tersedia pada socket Baileys.'
        )
    }

    if (typeof sock.sendNode !== 'function') {
        throw new Error(
            'sendNode tidak tersedia pada socket Baileys.'
        )
    }

    // === FIX BUG: Validasi teks dipindah ke luar loop ===
let parsedCustomText = ''
if (mode === '-teks') {
    if (sprOptions.random) {
        parsedCustomText = 'RANDOM' // Penanda untuk ambil acak di dalam loop
    } else {
        parsedCustomText = text.slice(text.toLowerCase().indexOf('-teks') + 5).trim()
        if (!parsedCustomText) return m.reply(`❌ *ᴛᴇᴋs ʙᴇʟᴜᴍ ᴅɪʙᴇʀɪᴋᴀɴ~*`)
        if (!parsedCustomText.includes('@tag')) return m.reply(`❌ *ᴘᴀᴋᴀɪ ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀ @tag~*`)
    }
} else if (mode === '-randomtag') {
    parsedCustomText = text.slice(text.toLowerCase().indexOf('-randomtag') + 10).trim()
    if (!parsedCustomText) parsedCustomText = 'Halo @tag! 👋'
    if (!parsedCustomText.includes('@tag')) return m.reply(`❌ *ᴘᴀᴋᴀɪ ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀ @tag~*`)
} else if (mode === '-spintax') {
    parsedCustomText = text.slice(text.toLowerCase().indexOf('-spintax') + 9).trim()
    if (!parsedCustomText) return m.reply(`❌ *ᴛᴇᴋs ʙᴇʟᴜᴍ ᴅɪʙᴇʀɪᴋᴀɴ~*`)
    if (!parsedCustomText.includes('@tag')) return m.reply(`❌ *ᴘᴀᴋᴀɪ ᴘʟᴀᴄᴇʜᴏʟᴅᴇʀ @tag~*`)
} else if (mode === '-poll') {
    // TAMBAHKAN DI SINI
    parsedCustomText = text.slice(text.toLowerCase().indexOf('-poll') + 5).trim()
    if (!parsedCustomText) return m.reply(`❌ *ᴘᴇʀᴛᴀɴʏᴀᴀɴ ᴘᴏʟʟ ʙᴇʟᴜᴍ ᴅɪʙᴇʀɪᴋᴀɴ~*`)
    
    const pollParts = parsedCustomText.split('|').map(x => x.trim()).filter(Boolean)
    if (pollParts.length < 3) {
        return m.reply(`❌ *Fᴏʀᴍᴀᴛ sᴀʟᴀʜ~*\n\n> Harus ada pertanyaan dan minimal 2 opsi.\n> Contoh: ${m.prefix}spr -poll Siapa yang paling ganteng?|Budi|Joko`)
    }
}
// ====================================================

await m.react('🕕')

    try {
        const groupJid = m.chat
        const meta = await sock.groupMetadata(groupJid)
        let participants =
    meta.participants || []

if (!participants.length) {
    throw new Error('Tidak ada anggota grup.')
}

/*
 * FILTER SPR
 */

if (sprOptions.adminOnly) {
    participants =
        participants.filter(
            isAdminParticipant
        )
}

if (sprOptions.nonAdminOnly) {
    participants =
        participants.filter(
            participant =>
                !isAdminParticipant(participant)
        )
}

if (sprOptions.limit) {
    participants =
        participants.slice(
            0,
            sprOptions.limit
        )
}

if (!participants.length) {
    return m.reply(
        `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴛᴀʀɢᴇᴛ sᴇsᴜᴀɪ ғɪʟᴛᴇʀ~*`
    )
}

console.log('[SPR FILTER]', {
    adminOnly:
        sprOptions.adminOnly,

    nonAdminOnly:
        sprOptions.nonAdminOnly,

    limit:
        sprOptions.limit,

    delay:
        sprOptions.delay,

    random:
        sprOptions.random,

    total:
        participants.length
})

        const meId = sock.user?.id
        const meLid = sock.user?.lid

        const addressingMode =
            meta.addressingMode || 'lid'

        const groupSenderIdentity =
            addressingMode === 'lid' && meLid
                ? meLid
                : meId
                
        const quotedMessage =
    getQuotedMessage(m)

        const quotedKey =
    getQuotedKey(m)

        if (!groupSenderIdentity) {
            throw new Error(
                'Identitas pengirim tidak ditemukan.'
            )
        }
        /*
 * KHUSUS — cari SEMUA target
 * Support:
 * @user
 * @user1 @user2
 * @me = akun yang mengetik command
 */

let khususParticipants = []
let khususText = null

if (mode === '-khusus') {
    const mentioned = m.mentionedJid || []

    /*
     * Ambil token target setelah -khusus.
     * @me diproses manual karena tidak masuk m.mentionedJid.
     */

    const targetTokens = args.slice(1)

    /*
     * Cari posisi target terakhir.
     * Target bisa berupa @user atau @me.
     */

let lastTargetIndex = 0

for (let i = 0; i < targetTokens.length; i++) {
    const token = targetTokens[i]
    const isNumber = /^[0-9+]+$/.test(token); // Cek apakah ini angka nomor HP

    if (
        token.toLowerCase() === '@me' ||
        token.startsWith('@') ||
        isNumber
    ) {
        lastTargetIndex = i + 1
    } else {
        break
    }
}

    /*
     * Pesan adalah semua teks setelah target terakhir.
     */

    khususText =
        targetTokens
            .slice(lastTargetIndex)
            .join(' ')
            .trim()

    if (!khususText) {
return m.reply(
    `❌ *ᴘᴇsᴀɴ ʙᴇʟᴜᴍ ᴅɪʙᴇʀɪᴋᴀɴ~*\n\n` +
    `Contoh:\n` +
    `> ${m.prefix}spr -khusus @user1 @user2 Halo kalian\n` +
    `> ${m.prefix}spr -khusus 628123456789 Halo manual\n` +
    `> ${m.prefix}spr -khusus @me Halo untukku`
)
    }

    /*
     * Kumpulkan semua target.
     */

    const targetJids = []

    for (let i = 0; i < lastTargetIndex; i++) {
        const token = targetTokens[i]

        /*
         * @me = orang yang mengetik command
         */

        if (token.toLowerCase() === '@me') {
            if (m.sender) {
                targetJids.push(m.sender)
            }

            continue
        }

        /*
         * Target mention WhatsApp.
         *
         * m.mentionedJid berisi JID asli,
         * jadi kita ambil berdasarkan urutan mention.
         */

    if (token.startsWith('@')) {
        const index =
            targetTokens
                .slice(0, i + 1)
                .filter(x =>
                    x.startsWith('@') &&
                    x.toLowerCase() !== '@me'
                )
                .length - 1

        const jid = mentioned[index]

        if (jid) {
            targetJids.push(jid)
        }
    } else {
        // Jika yang diketik adalah angka manual (contoh: 628xxx)
        const manualNumber = token.replace(/[^0-9]/g, '')
        if (manualNumber.length >= 10) {
            targetJids.push(`${manualNumber}@s.whatsapp.net`)
        }
    }
}

    /*
     * Hilangkan target duplikat.
     */

    const uniqueTargetJids = [
        ...new Set(targetJids)
    ]

    if (!uniqueTargetJids.length) {
        return m.reply(
            `❌ *ᴛᴀʀɢᴇᴛ ᴛɪᴅᴀᴋ ᴅitemukan~*`
        )
    }

    /*
     * Resolve semua target ke participant grup.
     */

    for (const targetJid of uniqueTargetJids) {
        const targetInfo =
            await resolveTarget(
                sock,
                targetJid,
                [targetJid]
            )

        if (!targetInfo) {
            continue
        }

        const participant =
            await findTargetParticipant(
                sock,
                participants,
                targetInfo
            )

        if (!participant) {
            console.log(
                '[SPR KHUSUS] Target tidak ditemukan:',
                targetJid
            )

            continue
        }

        /*
         * Hindari participant yang sama
         * masuk dua kali.
         */

        if (
            !khususParticipants.some(
                p => p.id === participant.id
            )
        ) {
            khususParticipants.push(
                participant
            )
        }
    }

    if (!khususParticipants.length) {
        return m.reply(
            `❌ *ᴛᴀʀɢᴇᴛ ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ~*`
        )
    }

    console.log(
        '[SPR KHUSUS] TARGETS:',
        khususParticipants.map(p => ({
            id: p.id,
            jid: p.jid
        }))
    )
}

        const defaultMessage = {
            conversation: '‎'
        }

        const defaultBytes =
            encodeWAMessage(defaultMessage)

        let groupCiphertext = null

        try {
            const {
                ciphertext
            } =
                await sock.signalRepository.encryptGroupMessage({
                    group: groupJid,
                    data: defaultBytes,
                    meId: groupSenderIdentity
                })

            groupCiphertext = ciphertext
        } catch (error) {
            console.log(
                '[SPR] Group encryption gagal:',
                error?.message || error
            )
        }

        const participantNodes = []
        let shouldIncludeDeviceIdentity = false
        let processed = 0

        /*
         * KHUSUS diproses terpisah supaya
         * hanya target yang dipilih yang dibuat node.
         */

/*
 * KHUSUS diproses menggunakan NIXCODE sPR
 */

if (mode === '-khusus') {
    const targetJids = khususParticipants.map(p => p.id)

    const messagePayload = {
        extendedTextMessage: {
            text: khususText,
            contextInfo: { mentionedJid: targetJids }
        }
    }

    if (quotedMessage && quotedKey) {
        messagePayload.extendedTextMessage.contextInfo = {
            ...messagePayload.extendedTextMessage.contextInfo,
            stanzaId: quotedKey.id,
            participant: quotedKey.participant,
            quotedMessage: quotedMessage,
            remoteJid: quotedKey.remoteJid,
            fromMe: quotedKey.fromMe
        }
    }

    try {
        const sPrMsgId = await sPR(sock, groupJid, messagePayload, {
            mode: "include",
            target: targetJids
        })
        
        await m.react('✅')
        return m.reply(
            `🎀 *sᴘʀ -ᴋʜᴜsᴜs ʙᴇʀʜᴀsɪʟ~* ✨\n\n` +
            `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n` +
            `┃\n` +
            `┃ 🎯 Mode : *-khusus (sPR)*\n` +
            `┃ 👥 Target : *${targetJids.length}*\n` +
            `┃ 🆔 ID : \`${sPrMsgId}\`\n` +
            `┃\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `> ✨ Pesan khusus berhasil dikirim~`
        )
    } catch (error) {
        console.error('[SPR KHUSUS] Error:', error)
        await m.react('❌')
        return m.reply(`❌ *sPR ɢᴀɢᴀʟ~*\n\n> ${error?.message || error}`)
    }
} else {
            /*
             * MODE NORMAL
             */

            for (
    let participantIndex = 0;
    participantIndex < participants.length;
    participantIndex++
) {
    const participant =
        participants[participantIndex]
        
        if (
    participantIndex > 0 &&
    sprOptions.delay > 0
) {
    await sleep(
        sprOptions.delay * 1000
    )
}

    const targetJid =
        participant?.id
                if (!targetJid) continue

                const targetUser =
                    jidDecode(targetJid)?.user ||
                    targetJid.split('@')[0]

                let personalizedMessage = null

if (mode === '-teks') {
    let customText = sprOptions.random ? randomItem(randomTemplates) : parsedCustomText
    
    personalizedMessage = {
        extendedTextMessage: {
            text: customText.replace(/@tag/gi, `@${targetUser}`),
            contextInfo: {
                mentionedJid: [targetJid]
            }
        }
    }
} else if (mode === '-randomtag') {
    const randomTarget = pickRandomOtherParticipant(participants, targetJid) || participant
    const randomTargetJid = randomTarget.id
    const randomTargetUser = jidDecode(randomTargetJid)?.user || randomTargetJid.split('@')[0]

    personalizedMessage = {
        extendedTextMessage: {
            text: parsedCustomText.replace(/@tag/gi, `@${randomTargetUser}`),
            contextInfo: {
                mentionedJid: [randomTargetJid]
            }
        }
    }
} else if (mode === '-spintax') {
    let customText = parseSpintax(parsedCustomText)
    
    personalizedMessage = {
        extendedTextMessage: {
            text: customText.replace(/@tag/gi, `@${targetUser}`),
            contextInfo: {
                mentionedJid: [targetJid]
            }
        }
    }
} else if (mode === '-poll') {
    const crypto = require('crypto') // Tambahkan require ini jika belum ada di atas
    
    const pollParts = parsedCustomText.split('|').map(x => x.trim()).filter(Boolean)
    const question = pollParts[0]
    const options = pollParts.slice(1).map(opt => ({ optionName: opt }))

    personalizedMessage = {
        pollCreationMessageV3: { // Pakai V3 untuk Baileys versi baru
            name: question,
            options: options,
            selectableOptionsCount: 1 
        },
        messageContextInfo: {
            messageSecret: crypto.randomBytes(32) // Ini kunci rahasianya!
        }
    }
} else if (mode === '-tag') {
    personalizedMessage = {
        extendedTextMessage: {
            text: `Halo @${targetUser}! 👋`,
            contextInfo: {
                mentionedJid: [targetJid]
            }
        }
    }
} else if (mode === '-pp') {
    const ppMessage = await getPPMessage(sock, targetJid)

    personalizedMessage = ppMessage
        ? {
            imageMessage: {
                ...ppMessage,
                caption: `Halo @${targetUser}! 👋`,
                contextInfo: {
                    mentionedJid: [targetJid]
                }
            }
        }
        : {
            extendedTextMessage: {
                text: `Halo @${targetUser}! 👋`,
                contextInfo: {
                    mentionedJid: [targetJid]
                }
            }
        }
} else if (mode === '-kontak') {
    personalizedMessage = await createContactMessage(sock, participant)
} else if (mode === '-nama') {
    const participantName = await getParticipantName(sock, participant, m.chat)

    personalizedMessage = {
        extendedTextMessage: {
            text: `Halo ${participantName}! 👋`
        }
    }
} else if (mode === '-sticker') {
    const kategori = args[1] || 'neko'
    const stickerBuffer = await getRandomSticker(kategori)
    
    if (stickerBuffer) {
        // Bikin format protobuf buat createParticipantNodes
        const media = await prepareWAMessageMedia(
            { sticker: stickerBuffer },
            { upload: sock.waUploadToServer }
        )
        
        if (media?.stickerMessage) {
            personalizedMessage = {
                stickerMessage: media.stickerMessage
            }
        }
    }
}
                
                if (
    personalizedMessage &&
    quotedMessage &&
    quotedKey
) {
    const messageType =
        Object.keys(personalizedMessage)[0]

    if (
        personalizedMessage[messageType] &&
        typeof personalizedMessage[messageType] === 'object'
    ) {
        personalizedMessage[messageType].contextInfo = {
            ...(personalizedMessage[messageType].contextInfo || {}),
            stanzaId:
                quotedKey.id,
            participant:
                quotedKey.participant,
            quotedMessage:
                quotedMessage,
            remoteJid:
                quotedKey.remoteJid,
            fromMe:
                quotedKey.fromMe
        }
    }
}

                if (!personalizedMessage) continue

                try {
                    const result =
                        await sock.createParticipantNodes(
                            [targetJid],
                            personalizedMessage,
                            {}
                        )

                    if (result?.nodes?.length) {
                        participantNodes.push(
                            ...result.nodes
                        )

                        processed +=
                            result.nodes.length
                    }

                    if (
                        result?.shouldIncludeDeviceIdentity
                    ) {
                        shouldIncludeDeviceIdentity =
                            true
                    }
                } catch (error) {
                    console.error(
                        '[SPR CREATE NODE ERROR]',
                        {
                            targetJid,
                            mode,
                            error:
                                error?.stack ||
                                error?.message ||
                                error
                        }
                    )
                }
            }
        }

        if (!participantNodes.length) {
            throw new Error(
                'Tidak berhasil membuat participant node.'
            )
        }

        const msgId =
            generateMessageIDV2(meId)

        const stanzaContent = []

        if (groupCiphertext) {
            stanzaContent.push({
                tag: 'enc',
                attrs: {
                    v: '2',
                    type: 'skmsg'
                },
                content:
                    groupCiphertext
            })
        }

        stanzaContent.push({
            tag: 'participants',
            attrs: {},
            content:
                participantNodes
        })

        if (
            shouldIncludeDeviceIdentity &&
            sock.authState?.creds?.account
        ) {
            stanzaContent.push({
                tag: 'device-identity',
                attrs: {},
                content:
                    b.encodeSignedDeviceIdentity(
                        sock.authState.creds.account,
                        true
                    )
            })
        }

        const stanza = {
            tag: 'message',
            attrs: {
                id: msgId,
                to: groupJid,
                type: 'text',
                ...(addressingMode === 'lid'
                    ? {
                        addressing_mode:
                            'lid'
                    }
                    : {})
            },
            content:
                stanzaContent
        }

        console.log(
            '[SPR STANZA]',
            {
                id: msgId,
                to: groupJid,
                mode,
                processed,
                participantNodes:
                    participantNodes.length,
                khususTargets:
                    mode === '-khusus'
                        ? khususParticipants.length
                        : 0
            }
        )

        /*
         * Tetap satu kali sendNode.
         * Tujuan stanza = GROUP.
         */

        await sock.sendNode(stanza)

        await m.react('✅')

        return m.reply(
            `🎀 *sᴘʀ ʙᴇʀʜᴀsɪʟ~* ✨\n\n` +
            `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n` +
            `┃\n` +
            `┃ 🎯 Mode : *${mode}*\n` +
`┃ 🛡️ Filter : *${
    sprOptions.adminOnly
        ? 'Admin'
        : sprOptions.nonAdminOnly
            ? 'Non-Admin'
            : 'Semua'
}*\n` +
`┃ 🔢 Limit : *${
    sprOptions.limit || 'Tidak dibatasi'
}*\n` +
`┃ ⏱️ Delay : *${
    sprOptions.delay
        ? `${sprOptions.delay} detik`
        : '0 detik'
}*\n` +
`┃ 🎲 Random : *${
    sprOptions.random
        ? 'Aktif'
        : 'Nonaktif'
}*\n` +
            `┃ 👥 Target : *${processed} anggota*\n` +
            `┃ 📦 Node : *${participantNodes.length}*\n` +
            (
                mode === '-khusus'
                    ? `┃ 🎯 Khusus : *${khususParticipants.length} target*\n`
                    : ''
            ) +
            `┃ 🆔 ID : \`${msgId}\`\n` +
            `┃\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `> ✨ Pesan per-recipient berhasil dikirim~`
        )
    } catch (error) {
        console.error(
            '[SPR] Error:',
            error
        )

        await m.react('❌')

        return m.reply(
            `❌ *sᴘʀ ɢᴀɢᴀʟ~*\n\n` +
            `> ${error?.message || error}\n\n` +
            `> Coba lagi yaa~ 🎀`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}