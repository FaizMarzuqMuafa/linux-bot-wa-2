import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilink2":
if (!isGroup) return;
if (!isAdmins) return;
if (!isBotAdmins) return;
let isKick = command === "antilink2";
let linkDB = isKick ? AntiLinkKick : antilinkGroups;
let dbFile = isKick
    ? projectPath('library', 'database', 'antilink2.json')
    : legacyAntiLinkFile;
if (args[0] === "on") {
    if (linkDB.includes(m.chat)) return replyV1(\`✅ \${command} sudah aktif!\`);
    linkDB.push(m.chat);
    fs.writeFileSync(dbFile, JSON.stringify(linkDB));
        } else if (args[0] === "off") {
    if (!linkDB.includes(m.chat)) return replyV1(\`❌ \${command} belum diaktifkan.\`);
    linkDB.splice(linkDB.indexOf(m.chat), 1);
    fs.writeFileSync(dbFile, JSON.stringify(linkDB));
    await replyV1(\`❌ \${command} telah dinonaktifkan!\`);
} else {
            await replyV1(\`⚠️ Gunakan:\\n- *.\${command} on* untuk mengaktifkan\\n- *.\${command} off* untuk menonaktifkan\`);
        }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilink2",
  commands: ["antilink2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
