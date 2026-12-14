
import path from 'node:path'

const API = 'https://catbox.moe/user/api.php'

function getExtFromMime(mime = '') {
  if (mime.includes('image/jpeg')) return '.jpg'
  if (mime.includes('image/png')) return '.png'
  if (mime.includes('image/webp')) return '.webp'
  if (mime.includes('image/gif')) return '.gif'
  if (mime.includes('video/mp4')) return '.mp4'
  if (mime.includes('video/webm')) return '.webm'
  if (mime.includes('audio/mpeg')) return '.mp3'
  if (mime.includes('audio/ogg')) return '.ogg'
  if (mime.includes('audio/mp4')) return '.m4a'
  if (mime.includes('application/pdf')) return '.pdf'
  if (mime.includes('application/zip')) return '.zip'
  return '.bin'
}

// Catbox saja (alur Mornye: fetch + FormData/Blob, timeout 90 dtk), tanpa fallback.
async function uploadCatbox(buffer, filename = 'file.bin', mime = 'application/octet-stream') {
  try {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', new Blob([buffer], { type: mime }), filename)

    const res = await fetch(API, { method: 'POST', body: form, signal: AbortSignal.timeout(90000) })
    if (!res.ok) return { status: false, code: res.status, result_url: null, error: `HTTP ${res.status}` }

    const url = String(await res.text()).trim()
    const valid = /^https?:\/\//.test(url)
    return {
      status: valid,
      code: res.status,
      result_url: valid ? url : null,
      error: valid ? undefined : (url.slice(0, 80) || 'Respons kosong')
    }
  } catch (err) {
    return { status: false, code: 500, result_url: null, error: err.message }
  }
}

let handler = async (m, { usedPrefix, command }) => {
  const q = m.quoted || m
  const mime = q.mimetype || q.msg?.mimetype || ''

  if (!mime) {
    return m.reply(
      `🌸 *TO URL - CATBOX*\n\n` +
      `Reply/kirim media dengan caption:\n` +
      `*${usedPrefix + command}*\n\n` +
      `Support: image, video, audio, sticker, document, pdf, zip, dll.`
    )
  }

  await m.react?.('🕒')

  try {
    const buffer = await q.download()

    if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 1) {
      await m.react?.('❌')
      return m.reply('❌ Gagal download media, buffer kosong.')
    }

    let filename =
      q.fileName ||
      q.msg?.fileName ||
      `Xeryuu-${Date.now()}${getExtFromMime(mime)}`

    filename = path.basename(filename)

    const result = await uploadCatbox(buffer, filename, mime)

    if (!result.status) {
      await m.react?.('❌')
      return m.reply(
        `❌ *Upload gagal!*\n\n` +
        `Code: ${result.code || '-'}\n` +
        `Error: ${result.error || 'Tidak diketahui'}`
      )
    }

    await m.react?.('✅')

    return m.reply(
      `乂 *TO URL - CATBOX*\n\n` +
      `✅ *Status:* Success\n` +
      `📦 *File:* ${filename}\n\n` +
      `🔗 *URL:*\n${result.result_url}`
    )
  } catch (e) {
    await m.react?.('❌')
    return m.reply(`❌ Error: ${e.message}`)
  }
}

handler.help = ['tourl']
handler.tags = ['tools']
handler.command = /^(tourl|tolink|upload)$/i

export default handler