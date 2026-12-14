import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "warcall":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isCreator && !isAdmins) return replyV1(mess.admin)
    const title = String(text || '').trim().slice(0, 80)
    if (!title) return replyV1(\`📣 *WAR CALL*\\n\\nContoh: \${prefix}warcall Mabar mulai 5 menit lagi\\n\\nGunakan dengan bijak; fitur memiliki cooldown 10 menit per grup.\`)
    conn.__xeryuuWarcallCooldowns ||= new Map()
    if (!global.db.groups) global.db.groups = {}
    const warcallGroup = global.db.groups[m.chat] ||= {}
    const now = Date.now()
    const lastAt = Math.max(Number(warcallGroup._warcallLastAt || 0), Number(conn.__xeryuuWarcallCooldowns.get(m.chat) || 0))
    const cooldownMs = 10 * 60 * 1000
    if (now - lastAt < cooldownMs) {
        const remaining = Math.ceil((cooldownMs - (now - lastAt)) / 60000)
        return replyV1(\`⏳ Warcall baru saja dipakai. Coba lagi sekitar \${remaining} menit lagi.\`)
    }
    try {
        await conn.relayMessage(m.chat, {
            scheduledCallCreationMessage: {
                callType: 2,
                scheduledTimestampMs: now,
                title
            }
        }, {})
        conn.__xeryuuWarcallCooldowns.set(m.chat, now)
        warcallGroup._warcallLastAt = now
        saveDB(global.db)
        return replyV1(\`✅ Warcall berhasil dikirim.\\nJudul: \${title}\`)
    } catch (error) {
        console.error('[WARCALL ERROR]', error?.stack || error)
        return replyV1(\`❌ Warcall gagal dikirim: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:warcall",
  commands: ["warcall"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
