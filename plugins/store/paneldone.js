import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "paneldone":
{
    if (!isOwner) return replyV1(mess.owner)
    if (!args[0]) return replyV1(\`Contoh: \${prefix}paneldone ORDXXXX | https://panel.domain | user@example.com | Password123\`)
    const raw = q
    const parts = raw.split('|').map(v => v.trim())
    const ref = parts.shift()
    try {
        const order = await storeService.finishPanel(ref, {
            url: parts[0],
            username: parts[1],
            password: parts.slice(2).join(' | ')
        })
        return replyV1(\`✅ Panel untuk *\${order.ref}* sudah dikirim ke customer.\`)
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:paneldone",
  commands: ["paneldone"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
