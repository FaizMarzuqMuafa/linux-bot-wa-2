import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "proses":
{
    if (!isOwner) return replyV1(mess.owner)
    if (!args[0]) return replyV1(\`Contoh: \${prefix}proses ORDXXXX\`)
    try {
        const order = await storeService.markProcessing(args[0], m.sender)
        return replyV1(\`✅ Order *\${order.ref}* sekarang berstatus *PROCESSING*.\\n\\n\${order.productType === 'panel' ? \`Setelah panel dibuat, gunakan:\\n\${prefix}paneldone \${order.ref} | URL | USERNAME/EMAIL | PASSWORD\` : \`Setelah bot siap, gunakan:\\n\${prefix}aktifsewa \${order.ref}\`}\`)
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:proses",
  commands: ["proses"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
