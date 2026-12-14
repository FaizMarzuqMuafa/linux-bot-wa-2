import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delown":
{
if (!isCreator) return replyV1(mess.owner)
if (!m.quoted && !text) return replyV1(example("6285###"))
const input = m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"
const input2 = input.split("@")[0]
if (input2 === global.owner || input == botNumber) return replyV1(\`Tidak bisa menghapus owner utama!\`)
if (!owners.includes(input)) return replyV1(\`Nomor \${input2} bukan owner bot!\`)
let posi = owners.indexOf(input)
await owners.splice(posi, 1)
await fs.writeFileSync(projectPath('library', 'database', 'owner.json'), JSON.stringify(owners, null, 2))
await replyV1(\`Berhasil menghapus owner ✅\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delown",
  commands: ["delown"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
