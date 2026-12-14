import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "playstore":
{
if (!text) return replyV1(\`\${prefix + command} WhatsApp\`)
await replyV1('Proses..')
await fetch(\`https://api.diioffc.web.id/api/search/playstore?query=\${text}\`).then(async (res) => {
let response = await res.json()
let teks = '*🔎 Hasil Pencarian PLAY STORE*\\n\\n'
for (let i of response.result) {
teks += \`*◦ Title :* \${i.nama}\\n\`
teks += \`*◦ Developer :* \${i.developer}\\n\`
teks += \`*◦ Rating :* \${i.rate}\\n\`
teks += \`*◦ Link Developer Url :* \${i.link_dev}\\n\`
teks += \`*◦ Link Apps Url :* \${i.link}\\n\\n\`
}
await replyV1(teks)
}).catch(err => replyV1('Error 🗿'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:playstore",
  commands: ["playstore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
