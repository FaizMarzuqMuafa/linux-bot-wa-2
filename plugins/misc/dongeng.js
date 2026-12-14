import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "dongeng":
{
 try {
 const res = await fetch('https://apizell.web.id/random/dongeng');
 const json = await res.json();
 let caption = \`*\${json.title}*\\n_By \${json.author}_\\n\\n\${json.storyContent.replace(/<[^>]*>/g, '').trim()}\\n\\n*Nasihat:* \${json.storyContent.split('Nasihat :')[1]?.trim() || '-'}\`;
 conn.sendMessage(m.chat, {
 image: { url: json.image },
 caption: caption
 }, { quoted: m });
 } catch (e) {
 await replyV1('Gagal mengambil dongeng. Coba lagi nanti.');
 console.error(e);
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:dongeng",
  commands: ["dongeng"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
