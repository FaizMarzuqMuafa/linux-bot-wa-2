import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalktguser":
{

    if (!text) return replyV1('Masukkan username Telegram publik!\\nContoh: ' + prefix + 'stalktguser telegram');
    try {
        await sendRichStalk(conn, m.chat, 'telegram', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKTGUSER]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKTGUSER]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Telegram'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalktguser",
  commands: ["stalktguser"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
