const axios = require('axios')
const cheerio = require('cheerio')
const zt = require('../../lib/zt')
const { withStalkCache } = require('../../lib/stalkCache')

const SRC = 'https://insta-stories-viewer.com'

async function lookupPrimary(user) {
  const { data: html } = await axios.get(`${SRC}/${encodeURIComponent(user)}/`, { timeout: 20000, responseType: 'text', maxContentLength: 2 * 1024 * 1024, headers: { 'User-Agent': zt.UA, 'Accept-Language': 'en-US,en;q=0.9' } })
  const $ = cheerio.load(String(html))
  const got = ($('.profile__tabs').first().attr('data-username') || '').trim().toLowerCase()
  if (got !== user) throw new Error('profil tidak ditemukan atau terproteksi')
  const t = (s, max = 1500) => $(s).first().text().replace(/\s+/g, ' ').trim().slice(0, max)
  let pic = ''
  try {
    const u = new URL($('.profile__avatar-pic').first().attr('src')?.trim() || '', SRC)
    if (u.protocol === 'https:') pic = u.href
  } catch {}
  return { user: got, pic, bio: t('.profile__description'), posts: t('.profile__stats-posts', 80), followers: t('.profile__stats-followers', 80), following: t('.profile__stats-follows', 80), provider: 'Insta Stories Viewer' }
}

async function lookupBackup(user) {
  const apiKey = String(global.stalkConfig?.instagramFallbackApiKey || global.xeryuuApiKeys?.instagramFallbackApiKey || '').trim()
  if (!apiKey) throw new Error('API cadangan Instagram belum diaktifkan. Isi INSTASCRAPE_API_KEY di settings.js.')
  const { data, status } = await axios.get('https://api.inscrape.dev/v1/instagram/profile', {
    params: { handle: user, include_highlights: false, include_posts: false }, timeout: 15000,
    headers: { 'User-Agent': zt.UA, Accept: 'application/json', 'x-api-key': apiKey },
    validateStatus: code => code < 600
  })
  if (status === 401) throw new Error('API key cadangan Instagram ditolak. Periksa INSTASCRAPE_API_KEY.')
  if (status === 402) throw new Error('Credit API cadangan Instagram habis atau limit tercapai.')
  if (status === 429) throw new Error('Provider cadangan Instagram sedang rate limit (HTTP 429).')
  if (status === 404) throw new Error('Endpoint InScrape tidak ditemukan.')
  if (status >= 500 || !data || data.success === false) throw new Error(data?.message || `Provider cadangan Instagram gagal (HTTP ${status}).`)
  const p = data.data?.profile || data.profile
  if (!p || String(p.username || '').toLowerCase() !== user) {
    const error = new Error('Akun Instagram tidak ditemukan atau provider tidak mengembalikan profil yang cocok.')
    error.noStaleFallback = true
    throw error
  }
  const count = value => value === null || value === undefined ? '-' : Number(value).toLocaleString('id-ID')
  return {
    user, pic: p.profile_pic_url_hd || p.profile_pic_url || '', bio: String(p.biography || ''),
    posts: count(p.media_count), followers: count(p.follower_count), following: count(p.following_count),
    provider: 'InScrape (cadangan)'
  }
}

const missingCount = value => value === undefined || value === null || value === '' || value === '-'
const countsComplete = p => !['posts', 'followers', 'following'].some(key => missingCount(p[key]))

// Lengkapi nilai yang kosong dari sumber lain tanpa menimpa yang sudah ada.
function fillMissing(base, extra) {
  const out = { ...base }
  for (const key of ['posts', 'followers', 'following', 'bio', 'pic']) if (missingCount(out[key]) && !missingCount(extra[key])) out[key] = extra[key]
  out.provider = `${base.provider} + ${extra.provider}`
  return out
}

async function lookup(user) {
  return withStalkCache(`instagram:${user}`, async () => {
    let primary = null
    let primaryError = null
    try { primary = await lookupPrimary(user) } catch (error) { primaryError = error }
    // Sumber utama sukses tapi hitungannya kosong -> jangan dianggap "tidak ada", lengkapi dari sumber cadangan.
    if (primary && countsComplete(primary)) return primary
    try {
      const backup = await lookupBackup(user)
      return primary ? fillMissing(primary, backup) : backup
    } catch (backupError) {
      if (primary) return { ...primary, partial: true }
      throw new Error(`Sumber utama: ${primaryError?.message || primaryError}; sumber cadangan: ${backupError?.message || backupError}`)
    }
  })
}

module.exports = {
  name: 'igstalk',
  command: ['igstalk', 'stalkig', 'igprofile', 'igcek'],
  category: 'tools',
  emoji: '📸',
  desc: 'Lihat profil Instagram publik (pengikut, postingan, bio)',
  usage: '<username>',
  run: async ({ sock, msg, from, args, prefix, command, reply }) => {
    const user = zt.input(msg, args).replace(/^@/, '').toLowerCase().split(/\s+/)[0]
    if (!/^[a-z0-9._]{1,30}$/.test(user || '')) return reply(`Masukkan username Instagram.\nContoh: ${prefix}${command} instagram`)
    await reply('⏳ Mencari profil Instagram...')
    try {
      const p = await lookup(user)
      if (p.cacheStale) {
        const when = p.cacheUpdatedAt ? new Date(p.cacheUpdatedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : 'waktu tidak diketahui'
        await reply(`⚠️ Provider Instagram sedang gagal. Data terakhir yang berhasil diambil (${when} WIB) dipakai sebagai cadangan; datanya mungkin sudah berubah.`)
      }
      const link = `https://www.instagram.com/${p.user}/`
      await zt.profileCard(sock, from, msg, {
        icon: '📸', eyebrow: 'Profil Instagram', name: `@${p.user}`, sub: 'Data bisa terlambat', photo: p.pic, text: p.bio,
        rows: [['Postingan', p.posts || '-'], ['Pengikut', p.followers || '-'], ['Mengikuti', p.following || '-'], ['Profil', link]],
        copy: [{ label: 'Salin link', value: link }, { label: 'Salin username', value: p.user }]
      })
    } catch (err) {
      console.log('[IGSTALK]', user, err.message)
      await reply('❌ Gagal mengambil profil. Data mungkin belum tersedia atau sumber sedang bermasalah.')
    }
  }
}
