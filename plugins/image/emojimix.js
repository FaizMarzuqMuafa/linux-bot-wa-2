import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "emojimix":
{
if (!text) return replyV1(example('😀|😍'))
if (!text.split("|")) return replyV1(example('😀|??'))
let [e1, e2] = text.split("|")
const tenorApiKey = getXeryuuPrivateKey('tenorApiKey', 'TENOR_API_KEY', ['tenorApiKey']);
if (!tenorApiKey) return replyV1('⚙️ API Emoji Kitchen belum dikonfigurasi. Isi TENOR_API_KEY atau xeryuuApiKeys.tenorApiKey di settings.js lokal.');
let brat = \`https://tenor.googleapis.com/v2/featured?key=\${encodeURIComponent(tenorApiKey)}&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v5&q=\${encodeURIComponent(e1)}&emoji2=\${encodeURIComponent(e2)}\`
let videoBuffer = await getBuffer(brat)
try {
await conn.sendAsSticker(m.chat, videoBuffer, m, {packname: global.packname})
} catch {}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:emojimix",
  commands: ["emojimix"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
