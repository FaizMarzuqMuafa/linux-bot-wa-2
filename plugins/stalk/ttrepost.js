import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttrepost":
{

    if (!text) return replyV1('Masukkan username TikTok!\\nContoh: ' + prefix + 'ttrepost username');
    try {
        await sendRichStalk(conn, m.chat, 'tiktokrepost', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[TTREPOST]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[TTREPOST]', err?.stack || err);
        await replyV1(formatStalkError(err, 'TikTok Repost'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ttrepost",
  commands: ["ttrepost"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
