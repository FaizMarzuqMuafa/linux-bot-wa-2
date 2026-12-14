import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "joinhistory":
{
    if (!m.isGroup) return replyV1(mess.group)
    const history = global.db?.groups?.[m.chat]?.joinhistory || {}
    const entries = []
    for (const [jid, v] of Object.entries(history)) {
        if (Array.isArray(v?.joins)) {
            for (const time of v.joins) entries.push({ jid, time })
        } else if (v?.joinedAt) {
            entries.push({ jid, time: v.joinedAt })
        }
    }
    entries.sort((a, b) => b.time - a.time)
    const list = entries.slice(0, 30)
    if (!list.length) return replyV1('❌ Belum ada riwayat member masuk yang tercatat.')
    let out = \`📥 *JOIN HISTORY*\\n━━━━━━━━━━━━━━━━━━\\n\`
    for (let i = 0; i < list.length; i++) {
        const item = list[i]
        out += \`\${i + 1}. @\${item.jid.split('@')[0]}\\n   📅 \${new Date(item.time).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB\\n\`
    }
    return replyV1(out)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:joinhistory",
  commands: ["joinhistory"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
