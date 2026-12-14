import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "resetrules":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}
    global.db.groups[m.chat].rules = ''
    return replyV1('✅ Peraturan grup berhasil dihapus.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:resetrules",
  commands: ["resetrules"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
