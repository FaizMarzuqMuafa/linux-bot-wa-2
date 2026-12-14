import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpamount":
{
    if (m.isGroup) return replyV1('🔒 Kelola convert pulsa hanya melalui chat pribadi bot.')
    if (!args[0]) return replyV1(\`Masukkan nominal: \${prefix}cpamount 50000\`)
    return convertPulsaSetAmount(args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpamount",
  commands: ["cpamount"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
