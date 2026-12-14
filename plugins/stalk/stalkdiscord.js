import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkdiscord":
{

    if (!text) return replyV1('Masukkan Discord User ID!\\nContoh: ' + prefix + 'stalkdiscord 123456789012345678');
    try {
        await sendRichStalk(conn, m.chat, 'discord', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALKDISCORD]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALKDISCORD]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Discord'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkdiscord",
  commands: ["stalkdiscord"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
