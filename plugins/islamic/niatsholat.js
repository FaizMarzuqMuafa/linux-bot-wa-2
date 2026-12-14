import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "niatsholat":
{
              try {
                let jir = await fetchJson('https://islamic-api-zhirrr.vercel.app/api/niatshalat')
                let niatSholat = jir

                if (!text) {
                  let daftarNiat = 'DAFTAR NIAT SHOLAT\\n\\n' + niatSholat.map((item) => \`- \${item.name}\`).join('\\n')
                  daftarNiat += '\\n\\nKetik .niatsholat [nama sholat] untuk melihat niat, contoh: .niatsholat subuh'
                  await replyV1(daftarNiat)
                } else {
                  let hasil = niatSholat.find((item) => item.name.toLowerCase().includes(text.toLowerCase()))

                  if (hasil) {
                    let tks = \`\${hasil.name.toUpperCase()}\\n\\n\` +
                      \`Arab: \${hasil.arabic}\\n\` +
                      \`Latin: \${hasil.latin}\\n\` +
                      \`Terjemahan: \${hasil.terjemahan}\`
                    await replyV1(tks)
                  } else {
                    await replyV1('Niat sholat yang lu cari ga ketemu cuy. Cek lagi nama sholatnya!')
                  }
                }
              } catch (err) {
                console.error(err)
                await replyV1('Error cuy, coba lagi ntar!')
              }
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:niatsholat",
  commands: ["niatsholat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
