import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stalkroblox":
{
    if (!text) return replyV1(\`Masukkan username atau User ID Roblox!\\nContoh: \${prefix}stalkroblox Builderman\`);
    try {
        await sendRichStalk(conn, m.chat, 'roblox', text.trim());
    } catch (err) {
        if (err?.name === 'StalkError') console.warn('[STALK ROBLOX]', err.code || 'ERROR', err.message || 'Provider gagal.');
        else console.error('[STALK ROBLOX]', err?.stack || err);
        await replyV1(formatStalkError(err, 'Roblox'));
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:stalkroblox",
  commands: ["stalkroblox"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
