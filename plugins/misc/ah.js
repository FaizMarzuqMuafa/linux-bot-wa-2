import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ah":
{
  if (!text) return replyV1(\`Example: \${prefix + command} Lagu sad\`);
  try {
    let search = await yts(\`\${text}\`);
    if (!search || search.all.length === 0) return replyV1(\`*Lagu tidak ditemukan!* ☹️\`);
    let { videoId, image, title, views, duration, author, ago, url, description } = search.all[0];
    let caption = \`「 *YOUTUBE PLAY* 」\\n\\n🆔 ID : \${videoId}\\n💬 Title : \${title}\\n📺 Views : \${views}\\n⏰ Duration : \${duration.timestamp}\\n▶️ Channel : \${author.name}\\n📆 Upload : \${ago}\\n🔗 URL Video : \${url}\`;

    await conn.sendMessage(m.chat, {
      image: { url: image },
      caption: caption,
      footer: \`\${global.namaOwner}\`,
      buttons: [
        {
         buttonId: \`\${prefix}ytmp2 \${url}\`, buttonText: { displayText: "Audio" }, type: 1
        },
       {
         buttonId: \`\${prefix}ytmp2 \${url}\`, buttonText: { displayText: "Audio" }, type: 1
        }
      ],
      headerType: 1,
      viewOnce: true,
      contextInfo: {
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: global.idSaluran,
          newsletterName: global.namaSaluran
        }
      }
    }, { quoted: m });
  } catch (err) {
    console.error(err);
    await replyV1(\`*Terjadi kesalahan!* 😭\\n\${err.message || err}\`);
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ah",
  commands: ["ah"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
