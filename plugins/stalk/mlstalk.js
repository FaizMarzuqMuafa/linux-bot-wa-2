import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mlstalk":
{
    if (!text) return replyV1(\`Masukkan User ID dan Zone ID MLBB!\\nContoh: \${prefix}stalkml 134972929|2687\`);
    try {
        await sendRichStalk(conn, m.chat, 'mlbb', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK MLBB]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK MLBB]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Mobile Legends'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:mlstalk",
  commands: ["mlstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
