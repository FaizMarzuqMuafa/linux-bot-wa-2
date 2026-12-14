import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "copyid":
{
    if (!text) return replyV1("ID grup tidak ditemukan!");
    await replyV1(\`📌 ID Grup:\\n\${text}\`);
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:copyid",
  commands: ["copyid"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
