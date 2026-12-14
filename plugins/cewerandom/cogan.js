import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cogan":
{
 try {
 const res = await fetch('https://raw.githubusercontent.com/veann-xyz/result-daniapi/main/cecan/cogan.json');
 const data = await res.json();
 if (!Array.isArray(data)) return replyV1('Data tidak valid.');
 const randomImage = data[Math.floor(Math.random() * data.length)];
 conn.sendMessage(m.chat, {
 image: { url: randomImage },
 caption: 'Nih cogan buat kamu :v'
 }, { quoted: m });
 } catch (err) {
 console.error(err);
 await replyV1('Gagal mengambil data cogan.');
 }
 }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cogan",
  commands: ["cogan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
