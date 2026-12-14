import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "discordstalk":
{

    if (!text) return replyV1('Masukkan Discord User ID!\\nContoh: ' + prefix + 'discordstalk 123456789012345678');
    try {
        await sendRichStalk(conn, m.chat, 'discord', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[DISCORDSTALK]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[DISCORDSTALK]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Discord'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:discordstalk",
  commands: ["discordstalk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
