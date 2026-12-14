import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "infogc":
{
if (!m.isGroup) return replyV1("Khusus grup")

let metadata = await conn.groupMetadata(m.chat)

await replyV1(\`Info Grup :

Nama : \${metadata.subject}
ID : \${metadata.id}
Member : \${metadata.participants.length}
Owner : \${metadata.owner}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:infogc",
  commands: ["infogc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
