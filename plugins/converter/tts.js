import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tts":
{
    if (!text) return replyV1("Contoh: .tts halo aku bot XnalzNotDev");

    try {
        const axios = (axiosModule.default ?? axiosModule);

        let url = \`https://translate.google.com/translate_tts?ie=UTF-8&tl=id&client=tw-ob&q=\${encodeURIComponent(text)}\`;

        await conn.sendMessage(m.chat, {
            audio: { url: url },
            mimetype: "audio/mpeg",
            ptt: false,
            contextInfo: {
                externalAdReply: {
                    title: "Text To Speech",
                    body: text,
                    thumbnailUrl: "https://img2.pixhost.to/images/7475/719282295_papaqueen.jpg",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m });

    } catch (e) {
        console.log(e);
        await replyV1("❌ Gagal convert text ke suara");
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tts",
  commands: ["tts"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
