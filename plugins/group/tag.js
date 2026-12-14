import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tag":
{
if (mess.group) {
 if (!m.isGroup) return replyV1(mess.group)
}
if (mess.owner) {
if (!isCreator) return replyV1(mess.owner)
}
if (mess.admin) {
if (!isAdmins) return replyV1(mess.admjn)
}
    if (!text) return replyV1(\`Contoh penggunaan:\\n\${prefix}tag @agus\`);

    let [mentionText] = text.split(' ');
    if (!mentionText.startsWith('@')) return replyV1('Harus tag user pakai @');

    const count = 1;

    let participants = m.metadata?.participants || [];
    let target = participants.find(p => {
        let jidNum = p.id.split('@')[0];
        return jidNum === mentionText.replace('@', '');
    });

    if (!target) return replyV1('User tidak ditemukan di grup!');

    for (let i = 0; i < count; i++) {
        await conn.sendMessage(
            m.chat,
            {
                text: \`Hai @\${target.id.split('@')[0]}! Ini mention ke-\${i+1}\`,
                mentions: [target.id]
            },
            { quoted: m }
        );
    }

    await replyV1(\`✅ Selesai menandai @\${target.id.split('@')[0]} sebanyak \${count} kali\`);
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:tag",
  commands: ["tag"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
