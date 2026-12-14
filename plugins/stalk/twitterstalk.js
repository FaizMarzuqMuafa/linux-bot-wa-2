import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "twitterstalk":
{

    if (!text) return replyV1('Masukkan username X/Twitter!\\nContoh: ' + prefix + 'twitterstalk username');
    try {
        await sendRichStalk(conn, m.chat, 'twitter', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[TWITTERSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[TWITTERSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'X/Twitter'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:twitterstalk",
  commands: ["twitterstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
