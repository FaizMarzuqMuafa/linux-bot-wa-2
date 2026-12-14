import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "aktifsewa":
{
    if (!isOwner) return replyV1(mess.owner)
    if (!args[0]) return replyV1(\`Contoh: \${prefix}aktifsewa ORDXXXX\`)
    try {
        const rental = await storeService.activateRental(args[0])
        return replyV1(\`✅ Sewa aktif.\\n🆔 *\${rental.id}*\\n📅 Expired: *\${new Date(rental.expiresAt).toLocaleString('id-ID')}*\`)
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:aktifsewa",
  commands: ["aktifsewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
