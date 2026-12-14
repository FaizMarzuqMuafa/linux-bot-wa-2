import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkpinterest":
{

    if (!text) return replyV1('Masukkan username Pinterest!\\nContoh: ' + prefix + 'stalkpinterest pinterest');
    try {
        await sendRichStalk(conn, m.chat, 'pinterest', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKPINTEREST]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKPINTEREST]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Pinterest'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkpinterest",
  commands: ["stalkpinterest"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
