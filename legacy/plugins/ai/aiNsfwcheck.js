import axios from 'axios'
import FormData from 'form-data'
import fs from 'fs'
import path from 'path'

async function uguu(filePath) {
  const form = new FormData()
  form.append('files[]', fs.createReadStream(filePath))
  const { data } = await axios.post('https://uguu.se/upload', form, {
    headers: { ...form.getHeaders() },
    timeout: 30000
  })
  const url = data?.files?.[0]?.url
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
    throw new Error('Penyedia upload tidak mengembalikan URL gambar yang valid.')
  }
  return url
}

let handler = async (m, { conn }) => {
  await m.react('✨')

  let q = m.quoted ? await m.getQuotedObj() : m

  if (q.mtype !== 'imageMessage') {
    return m.reply('Kirim atau reply gambar lalu ketik *.nsfwcheck*')
  }

  let buffer = await q.download()
  if (!buffer) return m.reply('❌ Gambar tidak berhasil dibaca. Kirim/reply gambar yang valid lalu coba lagi.')

  let tempFile = path.join(process.cwd(), `nsfw_${Date.now()}.jpg`)
  fs.writeFileSync(tempFile, buffer)

  try {
    let srcUrl = await uguu(tempFile)
    const endpoint = String(global.APIs?.deline || '').replace(/\/$/, '')
    if (!endpoint) throw new Error('Endpoint NSFW Check belum dikonfigurasi (global.APIs.deline).')

    const { data } = await axios.get(
      `${endpoint}/ai/nsfwcheck?url=${encodeURIComponent(srcUrl)}`,
      { timeout: 45000 }
    )
    const result = data?.result
    if (!result || typeof result.labelName !== 'string' || !Number.isFinite(Number(result.confidence))) {
      throw new Error(data?.message || 'API NSFW Check tidak mengembalikan hasil yang valid.')
    }

    let caption = `✨ *NSFW Check Result*\n\n`
    caption += `✨ Label : *${result.labelName}*\n`
    caption += `✨ Confidence : *${(Number(result.confidence) * 100).toFixed(2)}%*`

    await m.reply(caption)
  } catch (error) {
    console.error('[XERYUU NSFW CHECK]', error?.stack || error)
    await m.reply(`❌ NSFW Check gagal: ${error?.response?.status ? `HTTP ${error.response.status} — ` : ''}${error?.message || 'provider tidak merespons'}`)
  } finally {
    try { if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile) } catch (cleanupError) {
      console.warn('[XERYUU NSFW CHECK] cleanup gagal:', cleanupError?.message || cleanupError)
    }
  }
}

handler.help = ['nsfwcheck']
handler.tags = ['ai']
handler.command = /^nsfwcheck$/i
handler.limit = true

export default handler