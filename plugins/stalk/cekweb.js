import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text) return replyV1('📌 Contoh:\\n.cekweb namaproject')

    const webName = text.trim().toLowerCase()
    const url = \`https://\${webName}.vercel.app\`

    try {
        let res = await fetch(url)

        if (res.status === 200) {
            await replyV1(\`🌐 *CEK WEBSITE*

🔗 \${url}
⚡ Status: ✅ Online\`)
        } else {
            await replyV1(\`🌐 *CEK WEBSITE*

🔗 \${url}
⚠️ Status: ❌ Tidak normal (\${res.status})\`)
        }

    } catch (e) {
        await replyV1(\`🌐 *CEK WEBSITE*

🔗 \${url}
❌ Status: Offline / Tidak bisa diakses\`)
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:cekweb",
  commands: ["cekweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
