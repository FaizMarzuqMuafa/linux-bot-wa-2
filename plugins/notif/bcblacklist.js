import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bcblacklist":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        const requestedPage = Math.max(1, Number.parseInt(args[0] || '1', 10) || 1)
        return await sendBlacklistBroadcastMenu(requestedPage)
    } catch (error) {
        console.error('[BROADCAST BLACKLIST MENU]', error?.stack || error)
        return sendXeryuuImageReply(\`❌ Gagal memuat daftar grup: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bcblacklist",
  commands: ["bcblacklist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
