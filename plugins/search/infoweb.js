import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "infoweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text) return replyV1('📌 Contoh:\\n.infoweb namaproject')
    if (!global.vercelToken) return replyV1('❌ Token belum diset!')

    const webName = text.trim().toLowerCase()

    try {
        let res = await fetch(\`https://api.vercel.com/v9/projects/\${webName}\`, {
            headers: {
                Authorization: \`Bearer \${global.vercelToken}\`
            }
        })

        if (res.status === 404) {
            return replyV1(\`⚠️ *\${webName}* tidak ditemukan / sudah dihapus!\`)
        }

        let json = await res.json()

        let statusWeb = "❌ Offline"
        try {
            let cek = await fetch(\`https://\${webName}.vercel.app\`)
            if (cek.status === 200) statusWeb = "✅ Online"
        } catch {}

        await replyV1(\`📊 *INFO WEB XnalzNotDev*

📦 Nama: \${json.name}
🆔 ID: \${json.id}
⏰ Dibuat: \${new Date(json.createdAt).toLocaleString()}
🌐 https://\${json.name}.vercel.app
⚡ Status: \${statusWeb}\`)

    } catch (e) {
        console.log(e)
        await replyV1('❌ Gagal ambil info!')
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:infoweb",
  commands: ["infoweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
