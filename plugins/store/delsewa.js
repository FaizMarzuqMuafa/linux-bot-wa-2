import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delsewa":
{
    if (!isOwner) {
        return replyV1("Hanya owner yang bisa menggunakan command ini!")
    }
    const usage = "Contoh:\\n• Di dalam grup (tanpa link):\\n.delsewa\\n\\n• Di chat pribadi:\\n.delsewa https://chat.whatsapp.com/xxxxxxxxxxx"
    try {
        const input = String(text || '').trim()
        let groupId = ''
        let inviteCode = ''
        if (!input) {
            if (!isGroup) return replyV1(usage)
            groupId = m.chat
        } else {
            const jidMatch = input.match(/\\d+(?:-\\d+)?@g\\.us/)
            if (jidMatch) {
                groupId = jidMatch[0]
            } else {
                inviteCode = await extractGroupId(input)
                if (!inviteCode) {
                    return replyV1("❌ Link group tidak valid!")
                }
                try {
                    const info = await conn.groupGetInviteInfo(inviteCode)
                    groupId = String((info && info.id) || '').trim()
                    if (groupId && !groupId.includes('@')) groupId += '@g.us'
                } catch {}
            }
        }
        const removed = (groupId && sewaService.remove(groupId)) || (inviteCode && sewaService.remove(inviteCode))
        if (!removed) return replyV1("❌ Group tersebut tidak memiliki data sewa.")
        return replyV1("✅ *SEWA BERHASIL DIHAPUS*\\n\\n🆔 Group: " + (groupId || inviteCode))
    } catch (error) {
        console.error('[DEL SEWA]', error)
        return replyV1(
            "❌ Gagal menghapus sewa:\\n" +
            error.message
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delsewa",
  commands: ["delsewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
