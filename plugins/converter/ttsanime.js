import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttsanime":
{
    if (!text) return replyV1("Contoh: .ttsanime halo aku bot XnalzNotDev");

    try {
        const axios = (axiosModule.default ?? axiosModule);

        let url = \`https://translate.google.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=\${encodeURIComponent(text)}\`;

        await conn.sendMessage(m.chat, {
            audio: { url: url },
            mimetype: "audio/mpeg",
            ptt: false,
            contextInfo: {
                externalAdReply: {
                    title: "TTS Suara Anime",
                    body: text,
                    thumbnailUrl: "https://img2.pixhost.to/images/7475/719282295_papaqueen.jpg",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m });

    } catch (e) {
        console.log(e);
        await replyV1("❌ Gagal convert text ke suara anime");
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ttsanime",
  commands: ["ttsanime"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
