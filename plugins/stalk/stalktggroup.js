import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalktggroup":
{

    if (!text) return replyV1('Masukkan username grup Telegram publik!\\nContoh: ' + prefix + 'stalktggroup telegram');
    try {
        await sendRichStalk(conn, m.chat, 'telegram', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKTGGROUP]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKTGGROUP]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Telegram'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalktggroup",
  commands: ["stalktggroup"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
