import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "readmore":
{
  if (!text.includes('|')) return replyV1('Gunakan tanda "|" untuk memisahkan bagian teks dengan efek readmore.\\nContoh: .readmore aku | suka | kamu ❤️')
  const more = String.fromCharCode(8206).repeat(4001)
  const teks = text.split('|').join(more)
  await replyV1(teks)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:readmore",
  commands: ["readmore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
