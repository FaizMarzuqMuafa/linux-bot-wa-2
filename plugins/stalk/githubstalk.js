import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "githubstalk":
{
    const query = String(text || '').trim().replace(/^@/, '').split(/\\s+/)[0];
    if (!query) return replyV1('Masukkan username GitHub!\\nContoh: ' + prefix + 'githubstalk torvalds');
    try {
        await sendRichStalk(conn, m.chat, 'github', query);
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[GITHUBSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[GITHUBSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'GitHub'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:githubstalk",
  commands: ["githubstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
