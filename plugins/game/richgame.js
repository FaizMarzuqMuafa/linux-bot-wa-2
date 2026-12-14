import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richgame":
{
    const requested = String(args[0] || '').toLowerCase().trim()
    if (!requested) {
        try {
            await sendRichGameMenu(1)
        } catch (error) {
            console.error('[RICHGAME MENU INTERACTIVE]', error?.stack || error)
            await replyV1(richGameMenuFallback(1), { noAdReply: true })
        }
        break
    }

    try {
        const title = await sendRichHtmlGame(conn, m.chat, requested)
        await replyV1(\`✅ \${title} berhasil dikirim.\`, { noAdReply: true })
    } catch (error) {
        console.error('[RICHHTML]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Rich HTML: \${error?.message || error}\`, { noAdReply: true })
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richgame",
  commands: ["richgame"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
