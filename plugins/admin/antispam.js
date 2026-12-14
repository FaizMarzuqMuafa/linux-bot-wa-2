import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antispam":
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

    if (args[0] === "on") {
        db.chats[m.chat].antispam = true;
        return replyV1("✔️ AntiSpam berhasil diaktifkan!");
    } else if (args[0] === "off") {
        db.chats[m.chat].antispam = false;
        return replyV1("❌ AntiSpam dimatikan!");
    } else {
        return replyV1(\`❗ Gunakan:
- antispam on
- antispam off\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:antispam",
  commands: ["antispam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
