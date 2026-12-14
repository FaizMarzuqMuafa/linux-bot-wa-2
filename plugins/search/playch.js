const { vamxYtPlay } = require('../../src/lib/vamx')
const axios = require('axios')
const fs = require('fs')
const path = require('path')
const { execFile } = require('child_process')
const { promisify } = require('util')
const config = require('../../config')

const execFileAsync = promisify(execFile)

const pluginConfig = {
    name: 'playch',
    alias: ['pch'],
    category: 'search',
    description: 'Putar musik dari YouTube ke saluran (channel)',
    usage: '.playch <query>',
    example: '.playch sekuat hatimu lastchild',
    cooldown: 20,
    energi: 1,
    isEnabled: true
}

function getChannelJid() {
    const id = config?.saluran?.id
    if (!id) return ''
    if (typeof id === 'string' && id.includes('@')) return id
    // jika config hanya link, tidak bisa dipakai sebagai JID
    return ''
}

async function handler(m, { sock }) {
    const query = m.text?.trim()

    if (!query) {
        return m.reply(`
╭━━━〔 🌸 ＩＴＳＵＫＩ ＭＤ 🌸 〕━━━⬣
┃ 🎤 Masukkan judul lagu ya~
┃
┃ ✨ Contoh:
┃ \`${m.prefix}playch sekuat hatimu lastchild\`
╰━━━━━━━━━━━━━━━━━━⬣
        `.trim())
    }

    const channelJid = getChannelJid()
    if (!channelJid) {
        return m.reply('❌ ID saluran belum valid di config (config.saluran.id harus JID newsletter, contoh: 1203xxxx@newsletter).')
    }

    m.react('🎧')

    let tempMp3, output

    try {
        const data = await vamxYtPlay(query)
        const res = data?.result
        if (!res) throw new Error('Lagu tidak ditemukan')

        const audioUrl = res.mp3 || res.download_url || res.url_audio
        if (!audioUrl) throw new Error('URL audio tidak ditemukan dari hasil pencarian')

        const dl = await axios.get(audioUrl, {
            responseType: 'arraybuffer',
            timeout: 120000,
            maxContentLength: 50 * 1024 * 1024,
            maxBodyLength: 50 * 1024 * 1024
        })

        const tempDir = path.join(process.cwd(), 'temp')
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

        tempMp3 = path.join(tempDir, `play_${Date.now()}.mp3`)
        output = path.join(tempDir, `out_${Date.now()}.ogg`)

        fs.writeFileSync(tempMp3, Buffer.from(dl.data))

        let audioPayload
        let mimetype
        let asPtt = true

        // Prefer OGG/Opus untuk PTT channel; fallback ke MP3 kalau ffmpeg tidak ada.
        try {
            await execFileAsync('ffmpeg', ['-y', '-i', tempMp3, '-c:a', 'libopus', '-b:a', '64k', output], { timeout: 120000 })
            audioPayload = fs.readFileSync(output)
            mimetype = 'audio/ogg; codecs=opus'
            asPtt = true
        } catch (ffErr) {
            console.warn('[PlayCH] ffmpeg tidak tersedia/gagal, fallback kirim MP3:', ffErr.message)
            audioPayload = fs.readFileSync(tempMp3)
            mimetype = 'audio/mpeg'
            asPtt = false
        }

        const title = res.title || query
        const channel = res.author || res.channel || 'Unknown'
        const views = Number(res.views || 0).toLocaleString()
        const duration = res.duration_timestamp || res.duration || '-'

        const caption = `
╭━━━〔 🌟 ＩＴＳＵＫＩ ＭＤ 🌟 〕━━━⬣
┃ 🎤 𝑵𝒐𝒘 𝑷𝒆𝒓𝒇𝒐𝒓𝒎𝒊𝒏𝒈…
┃
┃ 🎶 𝑻𝒊𝒕𝒍𝒆 : ${title}
┃ 📺 𝑪𝒉𝒂𝒏𝒏𝒆𝒍 : ${channel}
┃ 👁 𝑽𝒊𝒆𝒘𝒔 : ${views}
┃ ⏱ 𝑫𝒖𝒓𝒂𝒕𝒊𝒐𝒏 : ${duration}
┃
┃ 💫 「最高のアイドルステージへ！」
┃ 🌸 Feel the music energy ~
╰━━━〔 💖 P L A Y A U D I O💖 〕━━━⬣
        `.trim()

        const sent = await sock.sendMessage(channelJid, {
            audio: audioPayload,
            mimetype,
            ptt: asPtt
        })

        const sentId = sent?.key?.id || sent?.message?.key?.id || '-'
        console.log('[PlayCH] sent result:', JSON.stringify({ to: channelJid, id: sentId, mimetype, ptt: asPtt }))

        await m.reply(`
╭━━━〔 ✨ 𝑺𝑻𝑨𝑮𝑬 𝑺𝑼𝑪𝑪𝑬𝑺𝑺 ✨ 〕━━━⬣
┃ 🎶 Lagu berhasil dikirim!
┃
┃ 💿 ${title}
┃ 📡 Ke saluran: ${channelJid}
┃ 🆔 Msg ID: ${sentId}
┃ ${asPtt ? '🎙️ Mode: PTT (OGG/Opus)' : '🎵 Mode: MP3 (fallback, ffmpeg tidak tersedia)'}
╰━━━━━━━━━━━━━━━━━━⬣
        `.trim())

        m.react('✨')

        // cleanup
        setTimeout(() => {
            try { if (tempMp3) fs.unlinkSync(tempMp3) } catch {}
            try { if (output) fs.unlinkSync(output) } catch {}
        }, 30000)

    } catch (e) {
        console.error('[PlayCH Itsuki Nakano]', e)
        m.react('❌')
        const msg = e?.response?.status ? `HTTP ${e.response.status} saat ambil audio` : (e.message || String(e))
        m.reply(`
╭━━━〔 ❌ 𝑬𝑹𝑹𝑶𝑹 𝑺𝑻𝑨𝑮𝑬 〕━━━⬣
┃ 💔 Gagal memproses lagu.
┃
┃ 🧾 ${msg.slice(0, 200)}
┃
┃ 🔍 Coba judul lain / cek config.saluran.id
╰━━━━━━━━━━━━━━━━━━⬣
        `.trim())
    }
}

module.exports = {
    config: pluginConfig,
    handler
}