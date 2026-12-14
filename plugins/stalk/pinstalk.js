import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinstalk":
{

    if (!text) return replyV1('Masukkan username Pinterest!\\nContoh: ' + prefix + 'pinstalk username');
    try {
        await sendRichStalk(conn, m.chat, 'pinterest', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[PINSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[PINSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Pinterest'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:pinstalk",
  commands: ["pinstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
