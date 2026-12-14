import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "historyweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!global.vercelToken) return replyV1('❌ Token belum diset!')

    try {
        let res = await fetch('https://api.vercel.com/v6/deployments', {
            headers: {
                Authorization: \`Bearer \${global.vercelToken}\`
            }
        })

        let json = await res.json()

        let teks = '📜 *DEPLOY HISTORY*\\n\\n'

        json.deployments.slice(0,5).forEach((v,i) => {
            teks += \`\${i+1}. \${v.name}\\n\`
            teks += \`⚡ \${v.state}\\n\`
            teks += \`🌐 https://\${v.url}\\n\\n\`
        })

        await replyV1(teks)

    } catch (e) {
        await replyV1('❌ Gagal ambil history')
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:historyweb",
  commands: ["historyweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
