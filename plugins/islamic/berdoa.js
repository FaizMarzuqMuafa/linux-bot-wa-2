import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "berdoa":
{
              try {
                let jir = await fetchJson('https://doa-doa-api-ahmadramadhan.fly.dev/api')
                let daftarDoa = jir

                if (!text) {
                  let listDoa = 'DAFTAR DOA\\n\\n' + daftarDoa.map((item) => \`- \${item.doa}\`).join('\\n')
                  listDoa += '\\n\\nKetik .doa [nama doa] untuk melihat doa, contoh: .doa doa sebelum tidur'
                  await replyV1(listDoa)
                } else {
                  let hasil = daftarDoa.find((item) => item.doa.toLowerCase().includes(text.toLowerCase()))

                  if (hasil) {
                    let tks = \`\${hasil.doa.toUpperCase()}\\n\\n\` +
                      \`Ayat: \${hasil.ayat}\\n\` +
                      \`Latin: \${hasil.latin}\\n\` +
                      \`Artinya: \${hasil.artinya}\`
                    await replyV1(tks)
                  } else {
                    await replyV1('Doa yang lu cari ga ketemu cuy. Cek lagi nama doanya!')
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
  name: "command:berdoa",
  commands: ["berdoa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
