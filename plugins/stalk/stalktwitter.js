import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalktwitter":
{

    if (!text) return replyV1('Masukkan username X/Twitter!\\nContoh: ' + prefix + 'stalktwitter example');
    try {
        await sendRichStalk(conn, m.chat, 'twitter', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKTWITTER]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKTWITTER]', err?.stack || err);
        await replyV1(formatStalkError(err, 'X/Twitter'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalktwitter",
  commands: ["stalktwitter"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
