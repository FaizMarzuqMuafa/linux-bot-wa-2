import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tobase64":
{
    if (!text) return replyV1("Masukan Text!")

    let result = Buffer.from(text).toString('base64')

    await replyV1(\`✅ Hasil Base64:\\n\\n\${result}\`)
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:tobase64",
  commands: ["tobase64"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
