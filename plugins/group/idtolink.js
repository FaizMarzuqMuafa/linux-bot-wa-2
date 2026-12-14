import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "idtolink":
{
    if (!isCreator) return replyV1(mess.owner)
    const groupId = text?.trim()
    if (!groupId) {
        return replyV1(
            \`*Penggunaan Salah!*\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${cmd} 120363xxxxxxxx@g.us\`
        )
    }
    if (!groupId.endsWith('@g.us')) {
        return replyV1(
            \`❌ ID grup tidak valid!\\n\\n\` +
            \`Contoh ID yang benar:\\n\` +
            \`120363xxxxxxxx@g.us\`
        )
    }
    try {
        const metadata = await conn.groupMetadata(groupId)
        const inviteCode = await conn.groupInviteCode(groupId)
        if (!inviteCode) {
            return replyV1('❌ Gagal mendapatkan kode invite grup.')
        }
        const link = \`https://chat.whatsapp.com/\${inviteCode}\`
        let teks = \`╭───「 *GROUP LINK* 」───

 ◦ *Nama* : \${metadata.subject}
 ◦ *ID*   : \${groupId}

 🔗 *Link Grup:*
 \${link}

╰──────────────────\`
        await replyV1(teks)
    } catch (err) {
        console.error('ID TO LINK ERROR:', err)
        return replyV1(
            \`❌ *Gagal mengambil link grup!*\\n\\n\` +
            \`Kemungkinan:\\n\` +
            \`• Bot belum join grup tersebut\\n\` +
            \`• ID grup salah\\n\` +
            \`• Bot tidak memiliki akses mengambil invite link\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:idtolink",
  commands: ["idtolink"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
