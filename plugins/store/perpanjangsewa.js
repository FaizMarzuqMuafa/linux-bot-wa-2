import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "perpanjangsewa":
{
    if (!isOwner) return replyV1(mess.owner)
    if (!args[0] || !args[1]) return replyV1(\`Contoh: \${prefix}tambahmasa SEWAXXXX 30d\\natau \${prefix}tambahmasa 62812xxxx 30d\`)
    try {
        const rental = await storeService.addTime(args[0], args[1])
        if (storeService.getRental(rental.id)) {
        }
        return replyV1(\`✅ Masa sewa ditambah.\\n🆔 *\${rental.id}*\\n📅 Expired baru: *\${new Date(rental.expiresAt).toLocaleString('id-ID')}*\`)
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:perpanjangsewa",
  commands: ["perpanjangsewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
