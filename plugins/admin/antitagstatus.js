import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antitagstatus":
{
if (mess.owner) {
if (!isCreator) return replyV1(mess.owner)
}
if (mess.admin) {
if (!isAdmins) return replyV1(mess.admin)
}
if (mess.botAdmin) {
if (!isBotAdmins) return replyV1(mess.botAdmin)
}
if (!m.isGroup) return replyV1("Khusus Buat grup jir lu siapa make di pribadi, otak rusak banyak coli inimah 😹")

const argsLower = q.toLowerCase();
if (argsLower === "on") {
        db.chats[m.chat].antitagsw = true
        return replyV1("✅ Anti Tag Status AKTIF!")
}
    if (argsLower === "off") {
        db.chats[m.chat].antitagsw = false
        return replyV1("✅ Anti Tag Status NONAKTIF!")
 }

if (db.chats[m.chat]?.antitagsw && m.isGroup) {

  const isStatusMention =
    m.messageStubType === 92 ||
    m.message?.protocolMessage?.type === 18 ||
    m.message?.protocolMessage?.type === 19

  if (isStatusMention) {
    if (!isBotAdmins) return
    if (isAdmins || isOwner || isCreator) return

    await conn.sendMessage(m.chat, {
      delete: {
        remoteJid: m.chat,
        fromMe: false,
        id: m.key.id,
        participant: m.key.participant || m.sender
      }
    })

    await addWarning(conn, m, "Menandai status", pushname)
    }
}
  break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:antitagstatus",
  commands: ["antitagstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
