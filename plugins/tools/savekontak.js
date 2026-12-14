import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "savekontak":
{
if (!isOwner) return replyV1(mess.owner)
if (!text) return replyV1(example("idgrupnya"))
let res = await conn.groupMetadata(text)
const halls = await res.participants.filter(v => v.id.endsWith('.net')).map(v => v.id)
for (let mem of halls) {
if (mem !== botNumber && mem.split("@")[0] !== global.owner) {
contacts.push(mem)
fs.writeFileSync(projectPath('library', 'database', 'contacts.json'), JSON.stringify(contacts))
}}
try {
const uniqueContacts = [...new Set(contacts)]
const vcardContent = uniqueContacts.map((contact, index) => {
const vcard = [
"BEGIN:VCARD",
"VERSION:3.0",
\`FN:Buyer Skyzopedia - \${contact.split("@")[0]}\`,
\`TEL;type=CELL;type=VOICE;waid=\${contact.split("@")[0]}:+\${contact.split("@")[0]}\`,
"END:VCARD",
"", ].join("\\n")
return vcard }).join("")
fs.writeFileSync(projectPath('library', 'database', 'contacts.vcf'), vcardContent, "utf8")
} catch (err) {
await replyV1(err.toString())
} finally {
if (m.chat !== m.sender) await replyV1(\`*Berhasil membuat file kontak ✅*
File kontak telah dikirim ke private chat
Total *\${halls.length}* kontak\`)
await conn.sendMessage(m.sender, { document: fs.readFileSync(projectPath('library', 'database', 'contacts.vcf')), fileName: "contacts.vcf", caption: \`File kontak berhasil dibuat ✅\\nTotal *\${halls.length}* kontak\`, mimetype: "text/vcard", }, { quoted: m })
contacts.splice(0, contacts.length)
await fs.writeFileSync(projectPath('library', 'database', 'contacts.json'), JSON.stringify(contacts))
await fs.writeFileSync(projectPath('library', 'database', 'contacts.vcf'), "")
}}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:savekontak",
  commands: ["savekontak"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
