import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "public":
{
if (!isCreator) return replyV1(mess.owner)
conn.public = true
if (conn.botRole !== 'JADIBOT') {
    global.db.settings.whatsappMode = 'public'
    saveDB(global.db)
}
return replyV1("✅ Mode bot diubah menjadi *PUBLIC*. Semua pengguna dapat menggunakan bot.")
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:public",
  commands: ["public"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
