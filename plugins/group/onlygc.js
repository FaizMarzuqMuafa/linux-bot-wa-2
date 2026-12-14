import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "onlygc": {
  if (!isCreator) return replyV1(mess.owner);
  const mode = String(args[0] || '').toLowerCase();
  if (!global.db.settings || typeof global.db.settings !== 'object') global.db.settings = {};
  if (mode === 'on') {
    global.db.settings.onlyGc = true;
    onlygc = true;
    if (typeof saveDB === 'function') saveDB(global.db);
    return replyV1('OnlyGC AKTIF. Bot hanya memproses pesan dari grup. Owner masih dapat mengirim .onlygc off melalui chat pribadi.');
  }
  if (mode === 'off') {
    global.db.settings.onlyGc = false;
    onlygc = false;
    if (typeof saveDB === 'function') saveDB(global.db);
    return replyV1('OnlyGC NONAKTIF. Bot kembali dapat digunakan di chat pribadi dan grup.');
  }
  const status = global.db.settings.onlyGc === true ? 'AKTIF' : 'NONAKTIF';
  return replyV1('Status OnlyGC: ' + status + '\\n\\n.onlygc on\\n.onlygc off');
}
break;
}`;

export default createLegacyCommandPlugin({
  name: 'command:onlygc',
  commands: ['onlygc'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
