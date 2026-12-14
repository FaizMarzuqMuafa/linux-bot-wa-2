import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bajingan":
{
              if (!m.isGroup) return replyV1(mess.group || 'Command ini hanya bisa digunakan di grup.')
              let member = participants.map(u => u.jid).filter(v => v !== conn.user.jid)
              let org = member[Math.floor(Math.random() * member.length)];
              conn.sendMessage(m.chat, {
                text: \`Anak \${command} di sini adalah @\${org.split('@')[0]}\`,
                mentions: [org]
              }, {
                quoted: m
              })
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bajingan",
  commands: ["bajingan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
