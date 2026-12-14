import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "instagramstalk":
{
    if (!text) return replyV1(\`Masukkan username Instagram!\\nContoh: \${prefix}stalkig ryzz2.009\`);
    try {
        await sendRichStalk(conn, m.chat, 'instagram', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK IG]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK IG]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Instagram'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:instagramstalk",
  commands: ["instagramstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
