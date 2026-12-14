import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kickinactive":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins) {
        return replyV1(mess.admin)
    }
    if (!isBotAdmins) {
        return replyV1(mess.botAdmin)
    }
    if (!groupMetadata) {
        return replyV1('❌ Gagal mengambil data grup.')
    }
    const days = parseInt(args[0])
    if (!days || isNaN(days) || days < 1) {
        return replyV1(
            \`❌ Masukkan jumlah hari.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}kickinactive 30\`
        )
    }
    if (days > 3650) {
        return replyV1('❌ Maksimal 3650 hari.')
    }
    const groupDb = global.db.groups[m.chat]
    if (!groupDb.inactive) {
        groupDb.inactive = {}
    }
    const now = Date.now()
    const limit = days * 24 * 60 * 60 * 1000
    const candidates = []
    for (const p of groupMetadata.participants) {
        if (p.admin) continue
        const jid =
            p.id ||
            p.phoneNumber ||
            p.lid
        if (!jid) continue
        const activity = groupDb.inactive[jid]
        if (!activity?.lastActive) continue
        const inactiveTime =
            now - activity.lastActive
        if (inactiveTime >= limit) {
            candidates.push({
                jid,
                days: Math.floor(
                    inactiveTime /
                    (1000 * 60 * 60 * 24)
                )
            })
        }
    }
    if (!candidates.length) {
        return replyV1(
            \`✅ Tidak ada member yang inactive selama \${days} hari atau lebih.\`
        )
    }

    let teks = \`⚠️ *KANDIDAT KICK INACTIVE*\\n\`
    teks += \`━━━━━━━━━━━━━━━━━━\\n\`
    teks += \`📅 Batas : \${days} hari\\n\`
    teks += \`👥 Kandidat : \${candidates.length}\\n\\n\`

    const preview = candidates.slice(0, 20)

    for (let i = 0; i < preview.length; i++) {

        const user = preview[i]

        teks += \`\${i + 1}. @\${user.jid.split('@')[0]}\\n\`
        teks += \`   🕐 \${user.days} hari tidak aktif\\n\`
    }

    await conn.sendMessage(
        m.chat,
        {
            text: teks,
            mentions: preview.map(x => x.jid)
        },
        { quoted: qtoko }
    )

    await sleep(2000)

    let kicked = 0
    let failed = 0

    for (const user of candidates) {

        try {

            await conn.groupParticipantsUpdate(
                m.chat,
                [user.jid],
                'remove'
            )

            delete groupDb.inactive[user.jid]

            kicked++

            await sleep(1000)

        } catch (err) {

            failed++

            console.error(
                '[KICK INACTIVE ERROR]',
                user.jid,
                err
            )
        }
    }
    await replyV1(
        \`✅ *KICK INACTIVE SELESAI*\\n\\n\` +
        \`📅 Batas : \${days} hari\\n\` +
        \`👥 Kandidat : \${candidates.length}\\n\` +
        \`🚪 Berhasil : \${kicked}\\n\` +
        \`❌ Gagal : \${failed}\`
    )
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:kickinactive",
  commands: ["kickinactive"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
