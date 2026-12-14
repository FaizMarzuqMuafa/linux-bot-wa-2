import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "self":
{
if (!isCreator) return replyV1(mess.owner)
conn.public = false
if (conn.botRole !== 'JADIBOT') {
    global.db.settings.whatsappMode = 'self'
    saveDB(global.db)
}
return replyV1("✅ Mode bot diubah menjadi *SELF*. Hanya owner yang dapat menggunakan bot.")
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:self",
  commands: ["self"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
