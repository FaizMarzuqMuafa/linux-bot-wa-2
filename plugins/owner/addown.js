import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addown":
{
if (!isCreator) return replyV1(mess.owner)
if (!m.quoted && !text) return replyV1(example("6285###"))
const input = m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, "") + "@s.whatsapp.net"
const input2 = input.split("@")[0]
if (input2 === global.owner || owners.includes(input) || input === botNumber) return replyV1(\`Nomor \${input2} sudah menjadi owner bot!\`)
owners.push(input)
await fs.writeFileSync(projectPath('library', 'database', 'owner.json'), JSON.stringify(owners, null, 2))
await replyV1(\`Berhasil menambah owner ✅\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:addown",
  commands: ["addown"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
