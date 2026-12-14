import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "botadmin":
{
    if (!m.isGroup) return replyV1(mess.group)
    return replyV1(
        \`🤖 *BOT STATUS GRUP*\\n\\n\` +
        \`👤 Admin kamu: *\${isAdmins ? 'YA' : 'TIDAK'}*\\n\` +
        \`🤖 Bot admin: *\${isBotAdmins ? 'YA' : 'TIDAK'}*\\n\` +
        \`🆔 Chat: \\\`\${m.chat}\\\`\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:botadmin",
  commands: ["botadmin"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
