const axios = require('axios')
const zt = require('../../lib/zt')
const { withStalkCache } = require('../../lib/stalkCache')

const wib = (iso) => (iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }) : '-')

module.exports = {
  name: 'githubstalk',
  command: ['githubstalk', 'ghstalk', 'stalkgithub'],
  category: 'tools',
  emoji: '🐙',
  desc: 'Lihat profil & statistik akun GitHub',
  usage: '<username>',
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const user = zt.input(msg, args).replace(/^@/, '').split(/\s+/)[0]
    if (!/^[A-Za-z0-9-]{1,39}$/.test(user || '')) return reply(`Masukkan username GitHub.\nContoh: ${prefix}githubstalk torvalds`)
    await reply('⏳ Mencari akun GitHub...')
    try {
      const d = await withStalkCache(`github:${user}`, async () => {
        const { data } = await axios.get(`https://api.github.com/users/${encodeURIComponent(user)}`, { headers: { 'User-Agent': 'Xeryuu-MD', Accept: 'application/vnd.github+json' }, timeout: 20000, validateStatus: status => status < 500 })
        if (data.message === 'Not Found') { const error = new Error(`Akun GitHub ${user} tidak ditemukan.`); error.noStaleFallback = true; throw error }
        if (!data.login) throw new Error(data.message || 'Respons GitHub tidak valid atau sedang dibatasi.')
        return data
      })
      if (d.cacheStale) await reply('⚠️ API GitHub sedang membatasi/gagal merespons. Data profil terakhir dipakai sementara; datanya mungkin sudah berubah.')
      await zt.profileCard(sock, from, msg, {
        icon: '🐙', eyebrow: 'Profil GitHub', name: d.name || d.login, sub: `@${d.login}`, photo: d.avatar_url, text: d.bio || '',
        rows: [['Perusahaan', d.company], ['Lokasi', d.location], ['Website', d.blog], ['Repo publik', zt.n(d.public_repos)], ['Gist', zt.n(d.public_gists)], ['Pengikut', zt.n(d.followers)], ['Mengikuti', zt.n(d.following)], ['Dibuat', wib(d.created_at)], ['Update', wib(d.updated_at)], ['Profil', d.html_url]],
        copy: [{ label: 'Salin link', value: d.html_url }]
      })
    } catch (err) {
      await reply(`❌ Gagal mengambil data GitHub: ${err.message}`)
    }
  }
}
