import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "robloxplayer":
{

    if (!text) return replyV1('Masukkan nama atau username Roblox!\\nContoh: ' + prefix + 'robloxplayer builderman');
    try {
        await sendRichStalk(conn, m.chat, 'roblox-search', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[ROBLOXPLAYER]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[ROBLOXPLAYER]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Roblox'));
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:robloxplayer",
  commands: ["robloxplayer"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
