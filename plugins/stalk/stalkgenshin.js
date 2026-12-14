import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkgenshin":
{

    if (!text) return replyV1('Masukkan UID Genshin Impact!\\nContoh: ' + prefix + 'stalkgenshin 800000000');
    try {
        await sendRichStalk(conn, m.chat, 'genshin', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKGENSHIN]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKGENSHIN]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Genshin Impact'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkgenshin",
  commands: ["stalkgenshin"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
