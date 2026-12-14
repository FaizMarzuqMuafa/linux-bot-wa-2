import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttstalk":
{
    if (!text) return replyV1(\`Masukkan username TikTok!\\nContoh: \${prefix}stalktt khaby.lame\`);
    try {
        await sendRichStalk(conn, m.chat, 'tiktok', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK TIKTOK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK TIKTOK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'TikTok'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ttstalk",
  commands: ["ttstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
