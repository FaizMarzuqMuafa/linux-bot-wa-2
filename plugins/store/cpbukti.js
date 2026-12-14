import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpbukti":
{
    if (m.isGroup) return replyV1('🔒 Bukti transaksi convert pulsa hanya dapat dikirim melalui chat pribadi bot.')
    return startConvertPulsaProof(args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpbukti",
  commands: ["cpbukti"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
