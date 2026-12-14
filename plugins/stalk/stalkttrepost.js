import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkttrepost":
{

    if (!text) return replyV1('Masukkan username TikTok!\\nContoh: ' + prefix + 'stalkttrepost example');
    try {
        await sendRichStalk(conn, m.chat, 'tiktokrepost', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKTTREPOST]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKTTREPOST]', err?.stack || err);
        await replyV1(formatStalkError(err, 'TikTok Repost'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkttrepost",
  commands: ["stalkttrepost"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
