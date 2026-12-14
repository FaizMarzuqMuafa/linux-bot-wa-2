import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "botmode":
{
    if (!isCreator) return replyV1(mess.owner);
    const mode = String(args[0] || '').toLowerCase();
    if (!mode || mode === 'status') {
        const activeMode = conn.public === false ? 'OFF / SELF' : 'ON / PUBLIC';
        return replyV1(\`⚙️ BOTMODE\\n\\nStatus: \${activeMode}\\nGunakan: \${prefix}botmode on atau \${prefix}botmode off\`);
    }
    if (!['on', 'off'].includes(mode)) return replyV1(\`Format: \${prefix}botmode on|off|status\`);
    conn.public = mode === 'on';
    if (conn.botRole !== 'JADIBOT') {
        global.db.settings.whatsappMode = mode === 'on' ? 'public' : 'self';
        saveDB(global.db);
    }
    return replyV1(\`✅ Bot mode sekarang \${mode === 'on' ? 'PUBLIC — menerima command pengguna' : 'SELF — hanya owner yang dapat menggunakan command'}.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:botmode",
  commands: ["botmode"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
