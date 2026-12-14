import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "autoshola":
{
    const mode = String(args[0] || '').toLowerCase();
    const scope = String(args[1] || '').toLowerCase();
    if (mode === 'all') {
        if (!isCreator) return replyV1(mess.owner);
        if (!global.db.settings || typeof global.db.settings !== 'object') global.db.settings = {};
        if (scope === 'on') {
            global.db.settings.autoSholatGlobalEnabled = true;
            for (const [jid, group] of Object.entries(global.db.groups || {})) {
                if (jid.endsWith('@g.us') && group && typeof group === 'object') group.autoshola = true;
            }
            if (typeof saveDB === 'function') saveDB(global.db);
            return replyV1('Auto Adzan global AKTIF untuk semua grup. Gunakan .autoshola all off untuk mematikan semuanya.');
        }
        if (scope === 'off') {
            global.db.settings.autoSholatGlobalEnabled = false;
            for (const [jid, group] of Object.entries(global.db.groups || {})) {
                if (jid.endsWith('@g.us') && group && typeof group === 'object') group.autoshola = false;
            }
            if (typeof saveDB === 'function') saveDB(global.db);
            return replyV1('Auto Adzan global NONAKTIF. Pengaturan semua grup ikut dimatikan.');
        }
        return replyV1('Penggunaan global:\\n.autoshola all on\\n.autoshola all off');
    }
    if (!m.isGroup) return replyV1(mess.group);
    if (!isAdmins && !isCreator) return replyV1(mess.admin);
    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {};
    if (!global.db.settings || typeof global.db.settings !== 'object') global.db.settings = {};
    if (mode === 'on') {
        global.db.settings.autoSholatGlobalEnabled = true;
        global.db.groups[m.chat].autoshola = true;
        if (typeof saveDB === 'function') saveDB(global.db);
        const cfg = global.autoSholatConfig || {};
        return replyV1('Auto Adzan aktif untuk grup ini. Jadwal: ' + (cfg.citySearch || 'JAKARTA PUSAT') + ' (' + (cfg.timezone || 'Asia/Jakarta') + ').');
    }
    if (mode === 'off') {
        global.db.groups[m.chat].autoshola = false;
        if (typeof saveDB === 'function') saveDB(global.db);
        return replyV1('Auto Adzan dimatikan untuk grup ini.');
    }
    return replyV1('Penggunaan:\\n.autoshola on - aktifkan grup ini\\n.autoshola off - matikan grup ini\\n.autoshola all on - owner aktifkan semua grup\\n.autoshola all off - owner matikan semua grup');
}

break
}`;

export default createLegacyCommandPlugin({
  name: "command:autoshola",
  commands: ["autoshola"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
