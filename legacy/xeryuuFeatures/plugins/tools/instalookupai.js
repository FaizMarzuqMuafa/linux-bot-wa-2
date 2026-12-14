/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const axios = require('axios')
const { load } = require('cheerio')

const SOURCE = 'https://insta-stories-viewer.com'
const FALLBACK_PHOTO = 'https://files.catbox.moe/bpmmcz.jpeg'

async function lookupInstagram(username) {
  const sourceUrl = `${SOURCE}/${encodeURIComponent(username)}/`
  const { data: html } = await axios.get(sourceUrl, {
    timeout: 20000,
    responseType: 'text',
    maxRedirects: 5,
    maxContentLength: 2 * 1024 * 1024,
    headers: { Accept: 'text/html', 'Accept-Language': 'en-US,en;q=0.9' }
  })
  if (typeof html !== 'string') throw new Error('Respons sumber bukan HTML.')
  const $ = load(html)
  const returnedUsername = ($('.profile__tabs').first().attr('data-username') || '').trim().toLowerCase()
  if (returnedUsername !== username) throw new Error('Profil belum tersedia atau sumber meminta verifikasi browser.')
  const readText = (selector, maxLength = 1500) => $(selector).first().text().replace(/\s+/g, ' ').trim().slice(0, maxLength)
  let profilePic = null
  const avatarSrc = $('.profile__avatar-pic').first().attr('src')?.trim()
  if (avatarSrc) {
    try {
      const url = new URL(avatarSrc, sourceUrl)
      if (url.protocol === 'https:' && !url.username && !url.password) profilePic = url.href
    } catch {}
  }
  return {
    username: returnedUsername,
    profileUrl: `https://www.instagram.com/${returnedUsername}/`,
    profilePic,
    biography: readText('.profile__description'),
    posts: readText('.profile__stats-posts', 80),
    followers: readText('.profile__stats-followers', 80),
    following: readText('.profile__stats-follows', 80)
  }
}

module.exports = {
  name: 'instalookupai',
  alias: ['instalookupai'],
  category: 'tools',
  desc: 'Lookup profil Instagram publik',
  cmds: ['instalookupai'],
  noLimit: true,
  run: async ({ sock, m, text, prefix, command, reply }) => {
    const username = String(text || '').trim().replace(/^@/, '').toLowerCase()
    if (!username) return reply(`Masukkan username Instagram.\nContoh: ${prefix}${command} rennz_dev`)
    if (!/^[a-z0-9._]{1,30}$/.test(username) || username.startsWith('.') || username.endsWith('.') || username.includes('..'))
      return reply('Username tidak valid. Kirim username saja, bukan URL atau teks tambahan.')
    let p
    try { p = await lookupInstagram(username) }
    catch (e) {
      console.error(`[IG Lookup Error] ${username}:`, e?.message || e)
      return reply('Gagal mengambil profil. Data mungkin tidak tersedia, sumber sedang bermasalah, atau membutuhkan verifikasi browser. Coba lagi nanti.')
    }
    const caption = `𓂀 INSTAGRAM LOOKUP\n━━━━━━━━━━━━━━━━━━\nUsername : @${p.username}\nPostingan : ${p.posts || '-'}\nPengikut : ${p.followers || '-'}\nMengikuti : ${p.following || '-'}\n\nBio:\n${p.biography || '(kosong / tidak tersedia)'}\n\nProfil: ${p.profileUrl}\n\nData bersumber dari halaman publik dan bisa terlambat.`
    try {
      if (p.profilePic) return await sock.sendMessage(m.chat, { image: { url: p.profilePic }, caption }, { quoted: m })
      return await sock.sendMessage(m.chat, { image: { url: FALLBACK_PHOTO }, caption }, { quoted: m })
    } catch (e) {
      console.error(`[IG Send Error] ${username}:`, e?.message || e)
      return reply(`Data @${username} ditemukan, tetapi gagal dikirim. Periksa log server.`)
    }
  }
}
