import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "npmstalk":
{

    if (!text) return replyV1('Masukkan username npm!\\nContoh: ' + prefix + 'npmstalk npm');
    try {
        await sendRichStalk(conn, m.chat, 'npm', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[NPMSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[NPMSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'npm'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:npmstalk",
  commands: ["npmstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
