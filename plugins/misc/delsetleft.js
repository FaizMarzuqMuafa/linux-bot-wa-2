import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delsetleft":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isCreator && !isAdmins) return replyV1(mess.admin)
    const group = global.db?.groups?.[m.chat]
    if (!group || (!Object.prototype.hasOwnProperty.call(group, 'leftEnabled') && !Object.prototype.hasOwnProperty.call(group, 'leftText'))) {
        return replyV1('ℹ️ Belum ada template setleft khusus untuk grup ini.')
    }
    delete group.leftEnabled
    delete group.leftText
    saveDB(global.db)
    return replyV1('✅ Template setleft khusus dihapus. Jika fitur goodbye biasa aktif, pesan goodbye biasa akan digunakan kembali.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delsetleft",
  commands: ["delsetleft"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
