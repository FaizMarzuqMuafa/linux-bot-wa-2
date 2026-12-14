const { execFile } = require('child_process')
const { promisify } = require('util')
const path = require('path')
const execFileAsync = promisify(execFile)

const YTDLP = path.join(process.cwd(), 'bin', 'yt-dlp')

async function getVideoInfo(url) {
  const { stdout } = await execFileAsync(
    YTDLP,
    ['-J', '--no-playlist', '-f', 'b[ext=mp4]/b', url],
    { timeout: 60000, maxBuffer: 50 * 1024 * 1024 }
  )
  const j = JSON.parse(stdout)

  let medias = []
  if (j.entries?.length) {
    medias = j.entries.filter(e => e.url).map(e => ({
      type: e.vcodec && e.vcodec !== 'none' ? 'video' : 'image',
      url: e.url
    }))
  } else if (j.url) {
    medias = [{ type: 'video', url: j.url }]
  }

  if (!medias.length) throw new Error('media tidak ditemukan')

  return {
    url: j.webpage_url || url,
    title: j.title || null,
    author: j.uploader || null,
    duration: j.duration_string || null,
    thumbnail: j.thumbnail || null,
    medias,
    headers: j.http_headers || {}
  }
}

module.exports = { getVideoInfo }