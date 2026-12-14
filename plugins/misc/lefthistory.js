import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lefthistory":
{
    if (!m.isGroup) return replyV1(mess.group)
    const history = global.db?.groups?.[m.chat]?.joinhistory || {}
    const entries = []
    for (const [jid, v] of Object.entries(history)) {
        if (Array.isArray(v?.leaves)) {
            for (const time of v.leaves) entries.push({ jid, time })
        } else if (v?.leftAt) {
            entries.push({ jid, time: v.leftAt })
        }
    }
    entries.sort((a, b) => b.time - a.time)
    const list = entries.slice(0, 30)
    if (!list.length) return replyV1('❌ Belum ada riwayat member keluar yang tercatat.')
    let out = \`📤 *LEAVE HISTORY*\\n━━━━━━━━━━━━━━━━━━\\n\`
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        out += \`\${i + 1}. @\${item.jid.split('@')[0]}\\n   📅 \${new Date(item.time).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB\\n\`
    }
    return replyV1(out)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:lefthistory",
  commands: ["lefthistory"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
