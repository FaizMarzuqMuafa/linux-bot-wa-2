import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkff":
{

    if (!text) return replyV1('Masukkan Player ID Free Fire!\\nContoh: ' + prefix + 'stalkff 1234567890');
    try {
        await sendRichStalk(conn, m.chat, 'freefire', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKFF]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKFF]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Free Fire'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkff",
  commands: ["stalkff"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
