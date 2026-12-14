import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "creategc":
{
 if (!isCreator) {
 return replyV1(mess.owner)
 }
 if (!args.join(" ")) {
 return replyV1(\`Use \${cmd} groupname\`);
 }
 try {
 const cret = await conn.groupCreate(args.join(" "), []);
 const response = await conn.groupInviteCode(cret.id);
 let creatorName = 'Nama tidak tersedia';
 try { creatorName = await conn.getName(cret.owner) || creatorName; } catch {}
 const createdAt = moment(cret.creation * 1000).tz("Asia/Jakarta").format("DD/MM/YYYY HH:mm:ss");
 const teks = \` 「 Create Group 」

▸ Nama grup : \${cret.subject}
▸ Dibuat oleh : \${String(creatorName).replace(/[\\r\\n\`]/g, ' ').slice(0, 80)}
▸ Waktu : \${createdAt} WIB

https://chat.whatsapp.com/\${response}
 \`;
 await conn.sendMessage(m.chat, { text: teks }, { quoted: m });
 } catch (e) {
 console.error(e)
 return replyV1("yah Error kak laporankan ke owner agar di perbaiki", e);
 }
 }
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:creategc",
  commands: ["creategc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
