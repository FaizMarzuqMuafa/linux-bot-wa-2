import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ffstalk":
{

    if (!text) return replyV1('Masukkan Player ID Free Fire!\\nContoh: ' + prefix + 'ffstalk 1234567890');
    try {
        await sendRichStalk(conn, m.chat, 'freefire', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[FFSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[FFSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Free Fire'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ffstalk",
  commands: ["ffstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
