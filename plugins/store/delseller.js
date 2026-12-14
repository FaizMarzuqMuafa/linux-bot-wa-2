import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delseller":
{
if (!isCreator) return replyV1(mess.owner)
if (!m.quoted && !text) return replyV1(example("6285###"))
const input = m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"
const input2 = input.split("@")[0]
if (input2 == global.owner || input == botNumber) return replyV1(\`Tidak bisa menghapus owner!\`)
if (!premium.includes(input)) return replyV1(\`Nomor \${input2} bukan reseller!\`)
let posi = premium.indexOf(input)
await premium.splice(posi, 1)
await fs.writeFileSync(projectPath('library', 'database', 'premium.json'), JSON.stringify(premium, null, 2))
await replyV1(\`Berhasil menghapus reseller ✅\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delseller",
  commands: ["delseller"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
