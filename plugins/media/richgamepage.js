import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richgamepage":
{
    const page = Number(args[0] || 1)
    try {
        await sendRichGameMenu(page)
    } catch (error) {
        console.error('[RICHGAME MENU INTERACTIVE]', error?.stack || error)
        await replyV1(richGameMenuFallback(page), { noAdReply: true })
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richgamepage",
  commands: ["richgamepage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
