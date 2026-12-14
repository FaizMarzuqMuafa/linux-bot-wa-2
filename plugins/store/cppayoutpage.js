import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cppayoutpage":
{
    if (m.isGroup) return replyV1('🔒 Kelola convert pulsa hanya melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session || session.step !== 'payout') return replyV1(\`Pilih nominal dan operator dahulu melalui \${prefix}convertpulsa.\`)
    return showConvertPulsaPayoutMethods(session, Number(args[0] || 0))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cppayoutpage",
  commands: ["cppayoutpage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
