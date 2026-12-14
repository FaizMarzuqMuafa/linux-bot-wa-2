import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "telestalk":
{
    if (!text) return replyV1(\`Masukkan username Telegram publik!\\nContoh: \${prefix}stalktele telegram\`);
    try {
        await sendRichStalk(conn, m.chat, 'telegram', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK TELEGRAM]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK TELEGRAM]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Telegram'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:telestalk",
  commands: ["telestalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
