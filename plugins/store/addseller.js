import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addseller":
{
if (!isCreator) return replyV1(mess.owner)
if (!text && !m.quoted) return replyV1(example("6285###"))
const input = m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"
const input2 = input.split("@")[0]
if (input2 === global.owner || premium.includes(input) || input === botNumber) return replyV1(\`Nomor \${input2} sudah menjadi reseller!\`)
premium.push(input)
await fs.writeFileSync(projectPath('library', 'database', 'premium.json'), JSON.stringify(premium, null, 2))
await replyV1(\`Berhasil menambah reseller ✅\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:addseller",
  commands: ["addseller"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
