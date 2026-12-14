import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

// Sumber utama bisa mati / tidak terjangkau (fetchJson mengembalikan objek Error, bukan data),
// jadi dicoba beberapa sumber berurutan dan terakhir memakai daftar bawaan supaya command tidak pernah error.
export const legacySource = String.raw`
 switch (String(command || '').toLowerCase()) {
case "quotes":
{
  const cadangan = [
    { quotes: 'Hidup itu seperti mengendarai sepeda. Agar tetap seimbang, kamu harus terus bergerak.', author: 'Albert Einstein' },
    { quotes: 'Satu-satunya hal yang harus kita takuti adalah ketakutan itu sendiri.', author: 'Franklin D. Roosevelt' },
    { quotes: 'Perjalanan seribu mil dimulai dengan satu langkah.', author: 'Lao Tzu' },
    { quotes: 'Jangan menunggu. Waktunya tidak akan pernah tepat.', author: 'Napoleon Hill' },
    { quotes: 'Pendidikan adalah senjata paling ampuh yang bisa kamu gunakan untuk mengubah dunia.', author: 'Nelson Mandela' },
    { quotes: 'Satu-satunya cara untuk melakukan pekerjaan hebat adalah mencintai apa yang kamu lakukan.', author: 'Steve Jobs' },
    { quotes: 'Kita adalah apa yang kita lakukan berulang kali. Keunggulan bukanlah tindakan, melainkan kebiasaan.', author: 'Will Durant' },
    { quotes: 'Habis gelap terbitlah terang.', author: 'R.A. Kartini' }
  ]
  const sumber = [
    async () => {
      const data = await fetchJson('https://raw.githubusercontent.com/Leoo7z/quotes/main/quotes-source/quotes.json', { timeout: 8000 })
      return Array.isArray(data) && data.length ? pickRandom(data) : null
    },
    async () => {
      const data = await fetchJson('https://dummyjson.com/quotes/random', { timeout: 8000 })
      return data && data.quote ? { quotes: data.quote, author: data.author } : null
    },
    async () => {
      const data = await fetchJson('https://zenquotes.io/api/random', { timeout: 8000 })
      return Array.isArray(data) && data[0] && data[0].q ? { quotes: data[0].q, author: data[0].a } : null
    }
  ]
  let quote = null
  for (const ambil of sumber) {
    try {
      const hasil = await ambil()
      if (hasil && hasil.quotes) { quote = hasil; break }
    } catch (e) {}
  }
  if (!quote) quote = pickRandom(cadangan)
  await replyV1(quote.quotes + '\n\nBy ' + (quote.author || 'Anonim'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:quotes",
  commands: ["quotes"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
