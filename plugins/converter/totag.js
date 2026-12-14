import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "totag":
{
    if (!isCreator && !isAdmins) return replyV1(mess.owner);

    if (!quoted || !quoted.message) return replyV1(\`Reply pesan teks yang ingin di-tag semua!\`);

    let members = m.metadata?.participants?.map(v => v.id) || [];

    let content;
    if (quoted.message.conversation) {
        content = quoted.message.conversation;
    } else if (quoted.message.extendedTextMessage) {
        content = quoted.message.extendedTextMessage.text;
    } else {
        return replyV1("Hanya mendukung pesan teks saja.");
    }

    await conn.sendMessage(
        m.chat,
        { text: content, mentions: members },
        { quoted: m }
    );
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:totag",
  commands: ["totag"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
