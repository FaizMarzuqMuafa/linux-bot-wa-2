import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkyt":
{
    if (!text) return replyV1(\`Masukkan username, handle, atau URL channel YouTube!\\nContoh: \${prefix}stalkyt @MrBeast\`);
    try {
        await sendRichStalk(conn, m.chat, 'youtube', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK YOUTUBE]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK YOUTUBE]', err?.stack || err);
        await replyV1(formatStalkError(err, 'YouTube'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkyt",
  commands: ["stalkyt"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
