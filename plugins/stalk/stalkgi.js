import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkgi":
{

    if (!text) return replyV1('Masukkan UID Genshin Impact!\\nContoh: ' + prefix + 'stalkgi 800000000');
    try {
        await sendRichStalk(conn, m.chat, 'genshin', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKGI]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKGI]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Genshin Impact'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkgi",
  commands: ["stalkgi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
