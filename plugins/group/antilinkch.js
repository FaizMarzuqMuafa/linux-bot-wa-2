import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilinkch":
{
if (!m.isGroup) return replyV1(mess.group)
if (mess.owner) {
if (!isCreator) return replyV1(mess.owner)
}
if (mess.admin) {
if (!isAdmins) return replyV1(mess.admin)
}
if (mess.botAdmin) {
if (!isBotAdmins) return replyV1(mess.botAdmin)
}
 if (!antichannel[m.chat]) antichannel[m.chat] = { active: false, warnings: {}, antichannel: false }

 const argsLower = q.toLowerCase();
 if (argsLower === 'on') {
 antichannel[m.chat].antichannel = true;
 saveAntichannel();
 await replyV1('✅ Anti Link Channel WhatsApp AKTIF!');
 } else if (argsLower === 'off') {
 antichannel[m.chat].antichannel = false;
 saveAntichannel();
 await replyV1('❌ Anti Link Channel WhatsApp NONAKTIF!');
 } else {
 await replyV1(\`Contoh:\\n\${prefix}antichannel on\\n\${prefix}antichannel off\`);
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilinkch",
  commands: ["antilinkch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
