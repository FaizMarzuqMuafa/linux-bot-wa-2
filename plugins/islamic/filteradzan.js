import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "filteradzan":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        const requestedPage = Math.max(1, Number.parseInt(args[0] || '1', 10) || 1)
        return await sendAdzanBlacklistMenu(requestedPage)
    } catch (error) {
        console.error('[AUTO ADZAN BLACKLIST MENU]', error?.stack || error)
        return sendXeryuuImageReply(\`❌ Gagal memuat daftar filter adzan: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:filteradzan",
  commands: ["filteradzan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
