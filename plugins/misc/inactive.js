import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "inactive":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!groupMetadata) {
        return replyV1('❌ Gagal mengambil data grup.')
    }

    const groupDb = global.db.groups[m.chat]

    if (!groupDb.inactive) {
        groupDb.inactive = {}
    }

    const now = Date.now()

    const members = groupMetadata.participants.filter(p => !p.admin)

    if (!members.length) {
        return replyV1('❌ Tidak ada member biasa.')
    }

    const data = members.map(p => {
        const jid =
            p.id ||
            p.phoneNumber ||
            p.lid

        const activity = groupDb.inactive[jid]

        const lastActive = activity?.lastActive || 0
        const messages = activity?.messages || 0

        const inactiveDays = lastActive
            ? Math.floor(
                (now - lastActive) /
                (1000 * 60 * 60 * 24)
            )
            : null

        return {
            jid,
            messages,
            inactiveDays
        }
    })

    data.sort((a, b) => {
        const aa = a.inactiveDays ?? 999999
        const bb = b.inactiveDays ?? 999999

        return bb - aa
    })

    let teks = \`📊 *INACTIVE MEMBER*\\n\`
    teks += \`━━━━━━━━━━━━━━━━━━\\n\`
    teks += \`👥 Total member : \${data.length}\\n\\n\`
    const list = data.slice(0, 30)
    for (let i = 0; i < list.length; i++) {
        const user = list[i]
        const inactive =
            user.inactiveDays === null
                ? 'Belum terdeteksi'
                : \`\${user.inactiveDays} hari\`
        teks += \`\${i + 1}. @\${user.jid.split('@')[0]}\\n\`
        teks += \`   🕐 Tidak aktif : \${inactive}\\n\`
        teks += \`   💬 Pesan : \${user.messages}\\n\\n\`
    }
    await conn.sendMessage(
        m.chat,
        {
            text: teks,
            mentions: list.map(x => x.jid)
        },
        { quoted: qtoko }
    )
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:inactive",
  commands: ["inactive"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
