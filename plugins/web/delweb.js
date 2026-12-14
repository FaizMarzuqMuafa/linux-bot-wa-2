import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delweb":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text) return replyV1('📌 Contoh:\\n.delweb namaproject')
    if (!global.vercelToken) return replyV1('❌ Token Vercel belum diset!')

    const webName = text.trim().toLowerCase()

    let msg = await replyV1(\`⏳ Menghapus *\${webName}*...\`)

    try {
        let res = await fetch(\`https://api.vercel.com/v9/projects/\${webName}\`, {
            method: "DELETE",
            headers: {
                Authorization: \`Bearer \${global.vercelToken}\`
            }
        })

        if (res.status === 200 || res.status === 204) {
            return conn.sendMessage(m.chat, {
                text: \`✅ Website *\${webName}* berhasil dihapus!\`,
                edit: msg.key
            })
        } else if (res.status === 404) {
            return conn.sendMessage(m.chat, {
                text: \`⚠️ Website tidak ditemukan!\`,
                edit: msg.key
            })
        } else {
            return conn.sendMessage(m.chat, {
                text: \`❌ Gagal hapus website!\`,
                edit: msg.key
            })
        }

    } catch (e) {
        console.log(e)
        conn.sendMessage(m.chat, {
            text: \`❌ Error saat hapus!\`,
            edit: msg.key
        })
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:delweb",
  commands: ["delweb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
