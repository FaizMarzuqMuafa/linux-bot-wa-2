import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listgroup":
{
    if (!isCreator) return replyV1(mess.owner)

    try {
        const groups = await conn.groupFetchAllParticipating()

        const groupList = Object.values(groups)

        if (groupList.length === 0) {
            return replyV1('❌ Bot belum bergabung di grup mana pun.')
        }

        let teks = \`╭─「 📋 LIST GRUP BOT 」\\n\`
        teks += \` Total Grup : \${groupList.length}\\n\`
        teks += \`╰──────────────\\n\\n\`

        groupList.forEach((group, index) => {
            teks += \`╭─「 \${index + 1}. \${group.subject || 'Tanpa Nama'} 」\\n\`
            teks += \` 🆔 ID : \${group.id}\\n\`
            teks += \` 👥 Member : \${group.participants?.length || 0}\\n\`
            teks += \`╰──────────────\\n\\n\`
        })

        await replyV1(teks)

    } catch (err) {
        console.error('Error listgroup:', err)
        await replyV1(\`❌ Gagal mengambil daftar grup.\\n\\n\${err.message}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:listgroup",
  commands: ["listgroup"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
