import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktokptv":
{
    await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } });

    if (!args[0]) return replyV1(\`❌ Masukkan link TikTok. Contoh: \${prefix + command} https://www.tiktok.com/@user/video/123456789\`);
    try {
        let res = await tiktok2x(\`\${args[0]}\`);
        if (res && !res.error) {
            await conn.sendMessage(m.chat, { text: formatTikTokInfo(res, 'TIKTOK - PTV') }, { quoted: m });
        }
        await conn.sendMessage(m.chat, {
            video: { url: res.no_watermark },
            fileName: \`tiktokptv.mp4\`,
            mimetype: 'video/mp4',
            ptv: true
        }, { quoted: m });

    } catch (err) {
        console.log(err);
        await replyV1('Gagal mendownload video, pastikan link TikTok valid');
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktokptv",
  commands: ["tiktokptv"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
