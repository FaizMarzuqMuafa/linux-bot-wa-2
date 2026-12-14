import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "oldestmember":
{
    if (!m.isGroup) return replyV1(mess.group)
    const history = global.db?.groups?.[m.chat]?.joinhistory || {}
    const entries = Object.entries(history)
        .map(([jid, v]) => ({ jid, joinedAt: v?.firstJoinedAt || v?.joinedAt || v?.joins?.[0] }))
        .filter(x => x.joinedAt)
        .sort((a, b) => a.joinedAt - b.joinedAt)
    if (!entries.length) return replyV1('❌ Belum ada riwayat join yang tercatat.')
    const oldest = entries[0]
    return replyV1(
        \`👑 *OLDEST MEMBER*\\n\\n\` +
        \`👤 Member: @\${oldest.jid.split('@')[0]}\\n\` +
        \`📅 Bergabung pertama kali: \${new Date(oldest.joinedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:oldestmember",
  commands: ["oldestmember"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
