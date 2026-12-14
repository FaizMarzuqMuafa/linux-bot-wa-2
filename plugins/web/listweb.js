import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!global.vercelToken) return replyV1('❌ Token Vercel belum diset!')

    try {
        let res = await fetch('https://api.vercel.com/v9/projects', {
            headers: {
                Authorization: \`Bearer \${global.vercelToken}\`
            }
        })

        let json = await res.json()

        if (!json.projects || json.projects.length === 0) {
            return replyV1('📭 Tidak ada website!')
        }

        let teks = \`🌐 *LIST WEBSITE XnalzNotDev*\\n\\n\`

        json.projects.forEach((v, i) => {
            teks += \`\${i+1}. \${v.name}\\n\`
            teks += \`🔗 https://\${v.name}.vercel.app\\n\\n\`
        })

        await replyV1(teks)

    } catch (e) {
        console.log(e)
        await replyV1('❌ Gagal mengambil data!')
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:listweb",
  commands: ["listweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
