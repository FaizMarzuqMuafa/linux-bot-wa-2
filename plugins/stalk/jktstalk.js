import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jktstalk":
{

    if (!text) return replyV1('Masukkan nama member JKT48!\\nContoh: ' + prefix + 'jktstalk Freya');
    try {
        await sendRichStalk(conn, m.chat, 'jkt48', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[JKTSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[JKTSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'JKT48'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:jktstalk",
  commands: ["jktstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
