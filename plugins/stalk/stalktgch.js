import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalktgch":
{

    if (!text) return replyV1('Masukkan username channel Telegram publik!\\nContoh: ' + prefix + 'stalktgch telegram');
    try {
        await sendRichStalk(conn, m.chat, 'telegram', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKTGCH]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKTGCH]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Telegram'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalktgch",
  commands: ["stalktgch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
