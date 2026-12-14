/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
// .dl / .ytmp3 / .ytmp4 — unduh video atau audio dari tautan apa pun yang didukung scraper Mori.
// Alur utama = Dionysus: scraper Mori (lib/moriScrapers.js) -> yt-dlp -> converter cadangan.
// Khusus YouTube, bila alur Dionysus gagal (mis. YouTube minta login / IP server diblokir), dipakai
// cadangan penyedia Xeryuu (library/musicDownloader.js: SaveTube, Vreden, Sanka, YtConvert, ytb.rip,
// Distube, dst.) sehingga .ytmp3 / .ytmp4 tetap berjalan.
// .ytmp3 / .ytmp4 / .ytdl juga menerima JUDUL, bukan hanya tautan.
const path = require('path')
const { pathToFileURL } = require('url')
const G = require('../../lib/morigrab')
const D = require('../../lib/downloader')
const Y = require('../../lib/ytdlp')

const AUDIO = ['dlmp3', 'ytmp3', 'audiodl', 'musicdl']
const SEARCHABLE = ['ytmp3', 'ytmp4', 'ytdl']
const YT_RE = /^(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i

let xeryuuMedia = null
async function media() {
  if (!xeryuuMedia) {
    const file = path.resolve(__dirname, '..', '..', '..', '..', 'library', 'musicDownloader.js')
    const mod = await import(pathToFileURL(file).href)
    xeryuuMedia = mod.default || mod
  }
  return xeryuuMedia
}

async function searchFirst(query) {
  try { const [r] = await Y.search(query, 1); if (r && r.url) return r } catch (e) { console.log('[ytmp] pencarian utama gagal:', e.message) }
  try { const [r] = await (await media()).searchYouTubeMusic(query, 1); if (r && r.url) return r } catch (e) { console.log('[ytmp] pencarian cadangan gagal:', e.message) }
  return null
}

const safeName = (s, fb) => String(s || fb).replace(/[\\/:*?"<>|\r\n]/g, '_').slice(0, 120) || fb

// cadangan Xeryuu untuk YouTube; melempar galat bila semua penyedia gagal
async function xeryuuYoutube(ctx, url, audio) {
  const { sock, m } = ctx
  const lib = await media()
  const link = lib.normalizeYouTubeUrl(url)
  if (!link) throw new Error('tautan YouTube tidak valid')
  let info = { source: 'YouTube', title: '', author: '', thumbnail: null }
  try { const [v] = await lib.searchYouTubeMusic(link, 1); if (v) info = { source: 'YouTube', title: v.title, author: (v.author && v.author.name) || '', thumbnail: v.thumbnail } } catch {}
  if (audio) {
    const r = await lib.downloadYouTubeAudio(link)
    const title = r.title || info.title || 'Audio YouTube'
    await D.sendCard(sock, m, D.caption({ ...info, title }, 'audio'), info.thumbnail)
    await sock.sendMessage(m.chat, { audio: r.buffer, mimetype: r.mimetype || 'audio/mpeg', fileName: `${safeName(title, 'audio')}.${r.ext || 'mp3'}`, ptt: false }, { quoted: m })
    return
  }
  const r = await lib.downloadYouTubeVideo(link)
  const title = r.title || info.title || 'Video YouTube'
  await sock.sendMessage(m.chat, { video: r.buffer, mimetype: 'video/mp4', fileName: `${safeName(title, 'video')}.mp4`, caption: D.caption({ ...info, title, filesize: r.buffer.length }, 'video') }, { quoted: m })
}

async function run(ctx) {
  const command = String(ctx.command || '').toLowerCase()
  const audio = AUDIO.includes(command)
  const opt = { audio, cmd: audio ? 'dlmp3' : 'dl' }
  if (command === 'ytmp3' || command === 'ytmp4') opt.cmd = command
  if (SEARCHABLE.includes(command)) opt.example = 'https://youtu.be/xxxxxxxxxxx  atau  judul lagu/video'

  let target = ctx
  const query = String(ctx.text || '').replace(/\s+/g, ' ').trim()
  if (SEARCHABLE.includes(command) && query && !D.pickUrl(query, ctx.m && ctx.m.quoted)) {
    const found = await searchFirst(query)
    if (!found) return ctx.reply('Video tidak ditemukan untuk: ' + query)
    target = { ...ctx, text: found.url }
  }

  // Jalankan alur Dionysus; pesan "Gagal mengunduh" ditahan dulu agar cadangan sempat dicoba.
  let failMsg = ''
  const reply = async (value, ...rest) => {
    if (typeof value === 'string' && /^Gagal mengunduh/.test(value)) { failMsg = value; return undefined }
    return ctx.reply(value, ...rest)
  }
  await G.grab({ ...target, reply }, opt)
  if (!failMsg) return true

  const url = D.pickUrl(target.text, ctx.m && ctx.m.quoted)
  if (!url || !YT_RE.test(url)) { await ctx.reply(failMsg); return true }
  try {
    await ctx.reply('Alur utama gagal, mencoba penyedia cadangan Xeryuu...')
    await xeryuuYoutube(ctx, url, audio)
  } catch (e) {
    console.log('[ytmp] cadangan Xeryuu gagal:', e.message)
    await ctx.reply(`${failMsg}\n> Cadangan Xeryuu: ${e.message}`)
  }
  return true
}

module.exports = {
  name: 'dl',
  alias: ['unduh', 'download', 'ytmp4', 'ytdl', ...AUDIO],
  category: 'unduh',
  cmds: ['dl', 'dlmp3', 'ytmp3', 'ytmp4'],
  desc: 'Downloader Mori multi-platform: tempel tautan apa pun (YouTube, TikTok, Instagram, Facebook, X, Spotify, Pinterest, Reddit, TeraBox, dll.)',
  run,
}
