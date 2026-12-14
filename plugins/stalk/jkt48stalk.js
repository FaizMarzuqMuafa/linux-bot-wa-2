import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jkt48stalk":
{

    if (!text) return replyV1('Masukkan nama member JKT48!\\nContoh: ' + prefix + 'jkt48stalk Freya');
    try {
        await sendRichStalk(conn, m.chat, 'jkt48', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[JKT48STALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[JKT48STALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'JKT48'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:jkt48stalk",
  commands: ["jkt48stalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
