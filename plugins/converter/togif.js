import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-togif":
{
    if (!quoted) return replyV1('Reply videonya dengan caption *.togif*')
    if (!/video/.test(mime)) return m.Eeply('Itu bukan video!')

    await replyV1('⏳ Sedang mengubah video ke GIF...')

    let media = await quoted.download()

    await conn.sendMessage(m.chat, {
        video: media,
        gifPlayback: true,
        caption: '✅ Nih GIF nya!'
    }, { quoted: m })

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:togif",
  commands: ["legacy-togif"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
