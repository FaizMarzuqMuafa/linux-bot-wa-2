import { hdvideo } from '../../lib/scrape/hd.js'

let handler = async (m, { conn, text, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
    if (!/video/.test(mime)) return m.reply(`Balas video dengan perintah *${usedPrefix + command}*`)

    m.reply('Sedang memproses video, mohon tunggu sebentar (bisa memakan waktu beberapa menit)...')

    try {
        let videoBuffer = await q.download()
        let outputUrl = await hdvideo(videoBuffer)

        await conn.sendMessage(m.chat, {
            video: { url: outputUrl },
            caption: '✅ Video Berhasil di-Enhance (2K)'
        }, { quoted: m })

    } catch (e) {
        console.error(e)
        m.reply('Terjadi kesalahan saat memproses video.')
    }
}

handler.help = ['hdvideo']
handler.tags = ['tools']
handler.command = /^(hdvideo|unblurvideo|vhd)$/i
handler.limit = true

export default handler