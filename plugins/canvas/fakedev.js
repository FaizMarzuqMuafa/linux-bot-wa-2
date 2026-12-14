const axios = require('axios')
const FormData = require('form-data')

const pluginConfig = {
    name: 'fakedev',
    alias: ['devmaker', 'fdev'],
    category: 'canvas',
    description: 'Membuat gambar fake developer card',
    usage: '.devmaker <nama>',
    example: '.devmaker SeaPRST',
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36'

async function upFiles(url, buffer, extraHeaders = {}) {
    const form = new FormData()
    form.append('files[]', buffer, { filename: 'pfp.jpg', contentType: 'image/jpeg' })
    const res = await axios.post(url, form, {
        headers: { ...form.getHeaders(), 'user-agent': UA, ...extraHeaders },
        timeout: 60000
    })
    const u = res.data?.files?.[0]?.url
    if (!res.data?.success || !u) throw new Error('Invalid response')
    return u
}

const uploaders = [
    (b) => upFiles('https://uguu.se/upload.php', b, { origin: 'https://uguu.se', referer: 'https://uguu.se/' }),
    (b) => upFiles('https://qu.ax/upload.php', b),
    async (b) => {
        const form = new FormData()
        form.append('reqtype', 'fileupload')
        form.append('fileToUpload', b, { filename: 'pfp.jpg', contentType: 'image/jpeg' })
        const res = await axios.post('https://catbox.moe/user/api.php', form, {
            headers: form.getHeaders(),
            timeout: 60000
        })
        const u = String(res.data).trim()
        if (!u.startsWith('http')) throw new Error('Invalid response')
        return u
    }
]

async function uploadImage(buffer) {
    const errors = []
    for (const up of uploaders) {
        try {
            return await up(buffer)
        } catch (e) {
            errors.push(e.message)
        }
    }
    throw new Error(`Semua uploader gagal: ${errors.join(' | ')}`)
}

async function handler(m, { sock }) {
    const nama = m.text?.trim()
    if (!nama) return m.reply(
        `⭐ *ꜰᴀᴋᴇ ᴅᴇᴠ ᴄᴀʀᴅ* ⭐\n\n` +
        `> \`${m.prefix}devmaker <nama>\`\n\n` +
        `💜 *Tips:* Reply gambar buat jadi foto profil kartumu~`
    )

    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    if (!isImage) return m.reply(
        `⭐ *ꜰᴀᴋᴇ ᴅᴇᴠ ᴄᴀʀᴅ* ⭐\n\n` +
        `> Assistent butuh foto dulu, dong~ ✨\n> Reply gambarnya ya 💜`
    )

    m.react('🌟')

    try {
        const buffer = await (m.isImage ? m.download() : m.quoted.download())
        if (!buffer) throw new Error('Gagal download gambar.')

const imageUrl = await uploadImage(buffer)

const check = await axios.head(imageUrl, { timeout: 15000, validateStatus: () => true })
if (!String(check.headers['content-type'] || '').startsWith('image/')) {
    throw new Error(`URL bukan gambar (${check.status} ${check.headers['content-type']})`)
}

        // --- API: XRINA ---
        const res = await axios.get('https://apiii-xrina.my.id/canvas/fakedev', {
            params: { name: nama, avatar: imageUrl },
            responseType: 'arraybuffer',
            timeout: 30000,
            validateStatus: () => true
        })

        const buff = Buffer.from(res.data)
        const contentType = String(res.headers['content-type'] || '')

        if (res.status !== 200 || contentType.includes('json') || contentType.includes('text')) {
            let msg = `API error (${res.status})`
            try {
                const errJson = JSON.parse(buff.toString())
                msg = errJson.message || errJson.error || msg
            } catch {}
            throw new Error(msg)
        }

        if (buff.length <= 2000) throw new Error('Hasil gambar korup/kosong.')

        m.react('⭐')
        await sock.sendMessage(m.chat, {
            image: buff,
            caption:
                `⭐ *ꜰᴀᴋᴇ ᴅᴇᴠ ᴄᴀʀᴅ* ⭐\n\n` +
                `> 💜 Nama: ${nama}\n` +
                `> ✨ Status: Kartu Assistent siap tampil!\n\n` +
                `_"Kebohongan itu juga bentuk cinta~"_ — いつき～なかの✨ 🌟`
        }, { quoted: m })

    } catch (error) {
        m.react('💔')
        m.reply(
            `💔 *ᴏᴏᴘs, ɢᴀɢᴀʟ* 💔\n\n` +
            `> ${error.message}\n\n` +
            `_Assistent juga bisa salah Tempat. Coba lagi ya~_ ⭐`
        )
    }
}

module.exports = { config: pluginConfig, handler }