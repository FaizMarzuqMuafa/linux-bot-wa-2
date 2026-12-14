import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "zodiac":
{

if (!text) return replyV1(\`Contoh : \${prefix+ command} 7 7 2005\`)
let zodiak = [
["capricorn", new Date(1970, 0, 1)],
["aquarius", new Date(1970, 0, 20)],
["pisces", new Date(1970, 1, 19)],
["aries", new Date(1970, 2, 21)],
["taurus", new Date(1970, 3, 21)],
["gemini", new Date(1970, 4, 21)],
["cancer", new Date(1970, 5, 22)],
["leo", new Date(1970, 6, 23)],
["virgo", new Date(1970, 7, 23)],
["libra", new Date(1970, 8, 23)],
["scorpio", new Date(1970, 9, 23)],
["sagittarius", new Date(1970, 10, 22)],
["capricorn", new Date(1970, 11, 22)]
].reverse()

function getZodiac(month, day) {
let d = new Date(1970, month - 1, day)
return zodiak.find(([unused,dArg]) => d >= dArg)[0]
}
// Format tanggal Indonesia: hari bulan tahun (pemisah spasi, -, / atau .). Contoh: 25 5 2005 / 25-05-2005
let parts = String(text).trim().split(/[\\s\\-\\/.]+/).map(Number)
let [hari, bulan, tahun] = parts
let date = new Date(tahun, (bulan || 0) - 1, hari)
if (parts.length < 3 || parts.some(n => !Number.isInteger(n)) || tahun < 1000 || date.getFullYear() !== tahun || date.getMonth() !== bulan - 1 || date.getDate() !== hari) {
  return replyV1(\`Tanggal tidak valid.\\n\\nFormat: hari bulan tahun\\nContoh : \${prefix+ command} 25 5 2005\`)
}
let birth = [date.getFullYear(), date.getMonth() + 1, date.getDate()]

let zodiac = await getZodiac(birth[1], birth[2])

let anu
try { anu = await primbon.zodiak(zodiac) } catch (error) { anu = null }
if (!anu || anu.status == false || !anu.message || typeof anu.message !== 'object') {
  return replyV1(\`♈ Zodiak kamu: *\${zodiac}*\\n\\n⚠️ Detail zodiak sedang tidak bisa diambil dari server, coba lagi nanti.\`)
}
await replyV1(\`• *Zodiak :* \${anu.message.zodiak}\\n• *Nomor :* \${anu.message.nomor_keberuntungan}\\n• *Aroma :* \${anu.message.aroma_keberuntungan}\\n• *Planet :* \${anu.message.planet_yang_mengitari}\\n• *Bunga :* \${anu.message.bunga_keberuntungan}\\n• *Warna :* \${anu.message.warna_keberuntungan}\\n• *Batu :* \${anu.message.batu_keberuntungan}\\n• *Elemen :* \${anu.message.elemen_keberuntungan}\\n• *Pasangan Zodiak :* \${anu.message.pasangan_zodiak}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:zodiac",
  commands: ["zodiac"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
