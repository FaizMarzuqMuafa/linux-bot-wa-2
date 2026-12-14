import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cppage":
{
    if (m.isGroup) return replyV1('🔒 Kelola convert pulsa hanya melalui chat pribadi bot.')
    return showConvertPulsaOperators(Number(args[0] || 0))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cppage",
  commands: ["cppage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
