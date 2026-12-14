import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkjkt":
{

    if (!text) return replyV1('Masukkan nama member JKT48!\\nContoh: ' + prefix + 'stalkjkt Freya');
    try {
        await sendRichStalk(conn, m.chat, 'jkt48', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKJKT]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKJKT]', err?.stack || err);
        await replyV1(formatStalkError(err, 'JKT48'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkjkt",
  commands: ["stalkjkt"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
