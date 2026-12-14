import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "google":
{
              if (!text) return replyV1(\`Contoh: \${cmd} lyrra\`)
              const apiKey = getXeryuuPrivateKey('googleCustomSearchApiKey', 'GOOGLE_CUSTOM_SEARCH_API_KEY', ['googleCustomSearchApiKey', 'googleApiKey'])
              const cx = getXeryuuPrivateKey('googleCustomSearchCx', 'GOOGLE_CUSTOM_SEARCH_CX', ['googleCustomSearchCx', 'googleSearchCx'])
              if (!apiKey || !cx) return replyV1('⚙️ Google Search belum dikonfigurasi. Isi GOOGLE_CUSTOM_SEARCH_API_KEY dan GOOGLE_CUSTOM_SEARCH_CX atau googleCustomSearchApiKey/googleCustomSearchCx di settings.js lokal.');
              const query = text
              const url = \`https://www.googleapis.com/customsearch/v1?q=\${encodeURIComponent(query)}&key=\${apiKey}&cx=\${cx}\`
              fetch(url).then(response => response.json()).then(data => {
                if (data.items && data.items.length > 0) {
                  let teks = \`Hasil pencarian Google: \${capital(text)}\\n\\n\`
                  data.items.forEach(item => {
                    teks += \`• Judul: \${item.title}\\n\`
                    teks += \`• Deskripsi: \${item.snippet}\\n\`
                    teks += \`• Link: \${item.link}\\n\\n\`
                  })
                  return replyV1Safe(teks)
                } else {
                  return replyV1('Tidak ada hasil yang ditemukan')
                }
              }).catch(err => {
                return replyV1('Terjadi kesalahan')
              })
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:google",
  commands: ["google"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
