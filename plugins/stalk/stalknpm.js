import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalknpm":
{

    if (!text) return replyV1('Masukkan username npm!\\nContoh: ' + prefix + 'stalknpm npm');
    try {
        await sendRichStalk(conn, m.chat, 'npm', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKNPM]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKNPM]', err?.stack || err);
        await replyV1(formatStalkError(err, 'npm'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalknpm",
  commands: ["stalknpm"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
