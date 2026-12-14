import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hitamin":
{
 if (!/image/.test(mime)) return replyV1("Reply gambar yang mau dihitamin dengan caption hitamin");
 const mediaPath = await conn.downloadAndSaveMediaMessage(qmsg);
 const buffer = fs.readFileSync(mediaPath);
 const base64Image = buffer.toString("base64");
 try {
const axios = (axiosModule.default ?? axiosModule);
 const response = await axios({
 url: "https://negro.consulting/api/process-image",
 method: "POST",
 data: {
 filter: "hitam",
 imageData: "data:image/png;base64," + base64Image
 }
 });

 const resultBuffer = Buffer.from(response.data.processedImageUrl.replace("data:image/png;base64,", ""), "base64");
 await conn.sendMessage(m.chat, { image: resultBuffer, caption: \`Selesai, pake filter hitam\` }, { quoted: m });

 fs.unlinkSync(mediaPath);
 } catch (err) {
 console.log(err);
 await replyV1("Gagal memproses gambar.");
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hitamin",
  commands: ["hitamin"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
