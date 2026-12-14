import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "resetprefix":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}
    global.db.groups[m.chat].prefix = '.'
    return replyV1(\`✅ Prefix grup dikembalikan ke default: *.*\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:resetprefix",
  commands: ["resetprefix"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
