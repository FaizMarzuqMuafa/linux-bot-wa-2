import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jpmch":
{
 if (!isCreator) return replyV1(mess.owner)
 if (!text && !m.quoted) return replyV1(example("Teksnya atau Reply teks"));
 var teks = m.quoted ? m.quoted.text : text;
 let total = 0;

 global.channels = loadChannels();

 if (global.channels.length === 0)
 return replyV1(\`
╔══════════════════════════╗
 ❌ KESALAHAN ❌
╚══════════════════════════╝
⚠️ Tidak ada saluran terdaftar untuk JPM!
Silakan daftarkan saluran terlebih dahulu.
\`);

 await replyV1(\`
╭─❰ PROCESSING MESSAGE ❱─╮
📮 Mengirim Pesan Ke:
 ➥ \${global.channels.length} Saluran
⏳ Mohon Tunggu...
╰─────────────────────╯
 \`);

 for (let id of global.channels) {
 try {
 await conn.sendMessage(id, { text: teks }, { quoted: qloc });
 total += 1;
 } catch (e) {
 console.log(\`⚠️ Gagal mengirim ke \${id}:\`, e);
 }
 await sleep(global.delayjpmch); // jeda tiap pengiriman
 }

 await replyV1(\`
╭─❰ RESULT SUMMARY ❱─╮
📨 Pesan Terkirim:
 ➥ \${total} Saluran
✅ Status: Berhasil!
Jeda : \${global.cooldown}
💌 Terima kasih telah menggunakan layanan ini.
╰─────────────────────╯
 \`);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jpmch",
  commands: ["jpmch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
