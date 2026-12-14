import path from 'path'
import mime from 'mime-types'

// .get / .fetch — ambil URL lalu LANGSUNG kirim sebagai dokumen, apa pun tipe filenya.
// Tidak ada cabang gambar/video/audio/teks, tidak ada parse JSON, tidak ada pesan "memproses":
// sebelumnya tiap tipe konten punya jalur sendiri (parse teks, pretty-print JSON, sticker, dll)
// yang membuat prosesnya terasa lama. Sekarang satu jalur: unduh -> kirim dokumen.

const MAX_BYTES = 500 * 1024 * 1024
const TIMEOUT_MS = 45 * 1000

function pickFilename(res, contentType) {
  const disposition = res.headers.get('content-disposition') || ''
  let filename = ''
  const star = disposition.match(/filename\*\s*=\s*(?:UTF-8'')?([^;]+)/i)
  const plain = disposition.match(/filename\s*=\s*"?([^";]+)"?/i)
  const raw = (star && star[1]) || (plain && plain[1]) || ''
  if (raw) {
    try { filename = decodeURIComponent(raw.trim().replace(/["']/g, '')) } catch { filename = raw.trim().replace(/["']/g, '') }
  }
  if (!filename) {
    try { filename = decodeURIComponent(path.basename(new URL(res.url).pathname)) } catch { filename = '' }
  }
  if (!filename) filename = 'file'
  if (!path.extname(filename)) {
    const ext = mime.extension(contentType)
    if (ext) filename += '.' + ext
  }
  return filename.replace(/[\\/:*?"<>|]/g, '_')
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(`Contoh:\n${usedPrefix + command} https://example.com/file.pdf`)
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    let url = text.trim().split(/\s+/)[0]
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url

    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)

    const contentType = res.headers.get('content-type')?.split(';')[0].trim() || 'application/octet-stream'
    if ((Number(res.headers.get('content-length')) || 0) > MAX_BYTES) {
      throw new Error('File terlalu besar (maks 500 MB)')
    }

    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length > MAX_BYTES) throw new Error('File terlalu besar (maks 500 MB)')
    clearTimeout(timer)

    const filename = pickFilename(res, contentType)
    const size = buffer.length >= 1024 * 1024
      ? `${(buffer.length / 1024 / 1024).toFixed(2)} MB`
      : `${(buffer.length / 1024).toFixed(1)} KB`

    return await conn.sendMessage(
      m.chat,
      {
        document: buffer,
        mimetype: contentType,
        fileName: filename,
        caption: `乂 *GET URL*\n\n📦 *Name:* ${filename}\n📄 *Type:* ${contentType}\n📏 *Size:* ${size}`
      },
      { quoted: m }
    )
  } catch (e) {
    clearTimeout(timer)
    const msg = e?.name === 'AbortError' ? 'Server terlalu lama merespons (lebih dari 45 detik)' : (e?.message || e)
    console.error(e)
    return m.reply(`❌ Error:\n${msg}`)
  }
}

handler.help = ['fetch', 'get'].map(v => `${v} <url>`)
handler.tags = ['tools']
handler.command = /^(fetch|get)$/i

export default handler
