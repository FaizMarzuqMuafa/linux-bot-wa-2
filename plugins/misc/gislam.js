import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "gislam":
{
              if (!text) return replyV1('Mau cari tentang apa?')
              async function islam(query) {
                try {
                  const response = await fetchJson(\`https://artikel-islam.netlify.app/.netlify/functions/api/ms?page=1&s=\${encodeURIComponent(query)}\`)
                  if (response.success) {
                    const articles = response.data.data
                    let message = \`Total artikel: \${articles.length}\\n\\n\`
                    articles.forEach((article, index) => {
                      message += \`\${index + 1}. Judul: \${article.title}\\nURL: \${article.url}\\n\\n\`
                    })
                    return message
                  } else {
                    return 'Gagal mengambil data'
                  }
                } catch (error) {
                  return 'Terjadi kesalahan saat mengambil data'
                }
              }
              let lp = await islam(text)
              await replyV1(lp)
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:gislam",
  commands: ["gislam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
