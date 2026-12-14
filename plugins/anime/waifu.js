import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "waifu":
{
  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })

    const batasWaktu = () => AbortSignal.timeout(10000)

    const ambilUrl = (endpoint, pilihUrl) => async () => {
      const res = await fetch(endpoint, { signal: batasWaktu() })
      if (!res.ok) throw new Error('Status ' + res.status)
      const url = pilihUrl(await res.json())
      if (!url) throw new Error('Respon sumber kosong')
      return url
    }

    const ambilBuffer = async (url) => {
      const res = await fetch(url, { signal: batasWaktu() })
      if (!res.ok) throw new Error('Status ' + res.status)
      return Buffer.from(await res.arrayBuffer())
    }

    const gambarValid = (buf) => {
      if (!buf || buf.length < 1024) return false
      const jpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
      const png = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
      const webp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP'
      return jpg || png || webp
    }

    const sumber = [
      ambilUrl('https://api.waifu.pics/sfw/waifu', d => d.url),
      ambilUrl('https://api.waifu.pics/sfw/neko', d => d.url),
      ambilUrl('https://api.waifu.pics/sfw/shinobu', d => d.url),
      ambilUrl('https://api.waifu.pics/sfw/megumin', d => d.url),
      ambilUrl('https://nekos.life/api/v2/img/waifu', d => d.url),
      ambilUrl('https://nekos.life/api/v2/img/neko', d => d.url),
      ambilUrl('https://api.waifu.im/search?included_tags=waifu&is_nsfw=false&height=%3E%3D800', d => d.images && d.images[0] && d.images[0].url),
      () => ambilBuffer('https://api.nexray.eu.cc/random/anime?type=waifu')
    ]

    for (let i = sumber.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sumber[i], sumber[j]] = [sumber[j], sumber[i]]
    }

    let gambar = null
    for (const ambil of sumber) {
      try {
        const hasil = await ambil()
        const buf = Buffer.isBuffer(hasil) ? hasil : await ambilBuffer(hasil)
        if (gambarValid(buf)) { gambar = buf; break }
      } catch (err) {
        console.error('[waifu] sumber gagal:', err.message || err)
      }
    }
    if (!gambar) throw new Error('Semua sumber gambar lagi bermasalah, coba lagi nanti ya')

    await conn.sendMessage(
      m.chat,
      {
        image: gambar,
        caption: '🌸 *Nih waifu nya~*'
      },
      { quoted: m }
    )
  } catch (e) {
    console.error(e)
    await replyV1('🍂 *Ups error:* ' + (e.message || e))
  } finally {
    await conn.sendMessage(m.chat, { react: { text: '', key: m.key } })
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:waifu",
  commands: ["waifu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
