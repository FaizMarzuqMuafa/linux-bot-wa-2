import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kik":
{
    if (!m.isGroup)
        return replyV1(mess.group)

    if (!isAdmins && !isCreator)
        return replyV1(mess.admin)

    if (!isBotAdmins)
        return replyV1(mess.botAdmin)

    let target

    if (m.mentionedJid?.length) {
        target = m.mentionedJid[0]
    } else if (m.quoted?.sender) {
        target = m.quoted.sender
    } else if (text) {
        const number = text.replace(/\\D/g, '')

        if (!number)
            return replyV1(\`Contoh: \${prefix}kick @user\`)

        target = number + '@s.whatsapp.net'
    } else {
        return replyV1(
            \`Reply/tag member yang ingin dikeluarkan.\\n\\n\` +
            \`Contoh: \${prefix}kick @user\`
        )
    }

    const normalizeJid = (jid) => {
        if (!jid) return null
        return jid.replace(/:\\d+(?=@)/, '').trim()
    }

    target = normalizeJid(target)

    try {
        const metadata = await conn.groupMetadata(m.chat)

        if (!metadata?.participants?.length) {
            return replyV1('❌ Gagal mengambil daftar anggota grup.')
        }

        const participant = metadata.participants.find(p => {
            const ids = [
                p.id,
                p.jid,
                p.lid,
                p.phoneNumber
            ]
                .filter(Boolean)
                .map(normalizeJid)

            return ids.includes(target)
        })

        if (!participant) {
            console.log('[KICK] Target:', target)
            console.log(
                '[KICK] Members:',
                metadata.participants.map(p => ({
                    id: p.id,
                    jid: p.jid,
                    lid: p.lid,
                    phoneNumber: p.phoneNumber
                }))
            )
            return replyV1(
                '❌ User tersebut tidak ditemukan di daftar anggota grup.\\n\\n' +
                'Coba gunakan reply atau tag @user.'
            )
        }
        const targetJid = normalizeJid(participant.id)
        const myBot = normalizeJid(botNumber)
        if (targetJid === myBot) {
            return replyV1('❌ Saya tidak bisa mengeluarkan diri sendiri.')
        }
        if (participant.admin) {
            return replyV1('❌ Tidak bisa mengeluarkan admin grup.')
        }
        await conn.groupParticipantsUpdate(
            m.chat,
            [targetJid],
            'remove'
        )
        if (!global.db.blacklist) {
            global.db.blacklist = {}
        }
        global.db.blacklist[targetJid] = {
            addedBy: m.sender,
            addedAt: Date.now(),
            reason: 'Dikeluarkan menggunakan command kick'
        }
        await replyV1(
            \`✅ Berhasil mengeluarkan @\${targetJid.split('@')[0]}\\n\` +
            \`🚫 User otomatis masuk blacklist.\`,
            {
                mentions: [targetJid]
            }
        )
    } catch (err) {
        console.error('[KICK ERROR]', err)

        await replyV1(
            \`❌ Gagal mengeluarkan member.\\n\\n\` +
            \`Error: \${err?.message || err}\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kik",
  commands: ["kik"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
