import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addidch":
{
 if (!isCreator) return replyV1(!isOwner);
 if (!text) return replyV1("Harap masukkan link saluran!");

 let channelLink = text.trim();

 if (!channelLink.includes("https://whatsapp.com/channel/")) {
 return replyV1("Link saluran tidak valid! Harus berupa link WhatsApp (https://whatsapp.com/channel/...)");
 }

 let channelId = channelLink.split("https://whatsapp.com/channel/")[1];
 if (!channelId) return replyV1("Gagal mengekstrak ID dari link saluran!");

 try {
 let res = await conn.newsletterMetadata("invite", channelId);

 if (!res.id) return replyV1("ID saluran tidak valid!");

 global.channels = loadChannels();

 if (global.channels.includes(res.id)) {
 return replyV1(\`ID Saluran *\${res.id}* sudah terdaftar!\`);
 }

 global.channels.push(res.id);
 saveChannels(global.channels);

 await replyV1(\`Berhasil menambahkan ID Saluran *\${res.id}* dari link:\\n\${channelLink}\\n\\nNama Saluran: \${res.name}\`);
 } catch (e) {
 console.error(e);
 await replyV1("Terjadi kesalahan saat memproses link saluran. Pastikan link valid!");
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:addidch",
  commands: ["addidch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
