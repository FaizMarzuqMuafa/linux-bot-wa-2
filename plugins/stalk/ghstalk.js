import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ghstalk":
{
    const query = String(text || '').trim().replace(/^@/, '').split(/\\s+/)[0];
    if (!query) return replyV1('Masukkan username GitHub!\\nContoh: ' + prefix + 'ghstalk torvalds');
    try {
        await sendRichStalk(conn, m.chat, 'github', query);
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[GHSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[GHSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'GitHub'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ghstalk",
  commands: ["ghstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
