import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "getrules":
{
    if (!m.isGroup) return replyV1(mess.group)
    const rules = String(global.db?.groups?.[m.chat]?.rules || '').trim()
    if (!rules) return replyV1(\`📜 Belum ada peraturan grup.\\n\\nAdmin dapat mengatur dengan \${prefix}setrules <teks>\`)
    return replyV1(
        \`📜 *PERATURAN GRUP*\\n━━━━━━━━━━━━━━━━━━\\n\${rules}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:getrules",
  commands: ["getrules"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
