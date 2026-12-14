import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "swdl2":
{
        if (!isOwner) return replyV1(mess.owner)

        if (!m.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
        return conn.sendMessage(from, { text: "Reply ke status (story) yang ingin kamu download!" }, { quoted: lol });
        }

       const quoted = m.message.extendedTextMessage.contextInfo.quotedMessage;

       let mediaType = null;
       let mediaMessage = null;
       await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
       if (quoted.imageMessage) {
           mediaType = "image";
           mediaMessage = quoted.imageMessage;
       } else if (quoted.videoMessage) {
           mediaType = "video";
           mediaMessage = quoted.videoMessage;
       } else {
       return conn.sendMessage(m.chat, { text: "Story yang diReply bukan gambar atau video." }, { quoted: m });
       }

       try {
           const stream = await downloadContentFromMessage(mediaMessage, mediaType);
           let buffer = Buffer.from([]);

           for await (const chunk of stream) {
           buffer = Buffer.concat([buffer, chunk]);
           }

           await conn.sendMessage(m.chat, {
           [mediaType]: buffer,
           caption: "Berhasil mendownload story!"
           }, { quoted: m });

       } catch (err) {
       console.error("Gagal download story:", err);
       await conn.sendMessage(from, { text: "Terjadi kesalahan saat download story." }, { quoted: m });
       }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:swdl2",
  commands: ["swdl2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
