import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilinkall":
{

if (!m.isGroup) return replyV1("Khusus grup")
if (!isAdmins && !isCreator) return replyV1("Khusus admin")

if (!antilink[m.chat]) antilink[m.chat] = { antilinkall: false, warnings: {} }

const argsLower = q.toLowerCase()

if (argsLower === "on") {

antilink[m.chat].antilinkall = true
saveAntilink()

await replyV1("✅ AntiLink Semua AKTIF!")

}

else if (argsLower === "off") {

antilink[m.chat].antilinkall = false
saveAntilink()

await replyV1("❌ AntiLink Semua NONAKTIF!")

}

else {

await replyV1(\`Contoh:\\n\${prefix}antilinkall on\\n\${prefix}antilinkall off\`)

}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilinkall",
  commands: ["antilinkall"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
