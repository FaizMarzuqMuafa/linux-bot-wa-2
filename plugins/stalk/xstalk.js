import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "xstalk":
{

    if (!text) return replyV1('Masukkan username X/Twitter!\\nContoh: ' + prefix + 'xstalk username');
    try {
        await sendRichStalk(conn, m.chat, 'twitter', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[XSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[XSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'X/Twitter'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:xstalk",
  commands: ["xstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
