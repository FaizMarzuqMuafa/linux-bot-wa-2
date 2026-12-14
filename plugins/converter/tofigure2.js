import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tofigure2":
{
  try {
    const axios = (axiosModule.default ?? axiosModule);
    const FormData = (formDataModule.default ?? formDataModule);

    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || "";

    if (!/image/.test(mime))
      return replyV1(\`✨ Balas *gambar* dengan caption *.\${command}*\`);

    await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });

    const buffer = await q.download();
    if (!buffer) throw new Error("❌ Gagal mengunduh gambar");

    const uploadToCatbox = async (buffer) => {
      const form = new FormData();
      form.append("reqtype", "fileupload");
      form.append("fileToUpload", buffer, {
        filename: "photo.jpg",
        contentType: "image/jpeg",
      });
      const res = await axios.post("https://catbox.moe/user/api.php", form, {
        headers: form.getHeaders(),
      });
      if (typeof res.data === "string" && res.data.startsWith("http"))
        return res.data.trim();
      throw new Error("Gagal upload ke Catbox: " + res.data);
    };

    const imageUrl = await uploadToCatbox(buffer);
    if (!/^https?:\\/\\//.test(imageUrl))
      throw new Error("URL hasil upload tidak valid");

    console.log("Image URL:", imageUrl);

    const apiUrl = \`https://api-faa.my.id/faa/tofigurav2?url=\${encodeURIComponent(
      imageUrl
    )}&prompt=\${encodeURIComponent("make a 3D anime figure without visible hands or arms")}\`;

    const resApi = await axios.get(apiUrl, {
      responseType: "arraybuffer",
      timeout: 180000,
    });

    const resultBuffer = Buffer.from(resApi.data);
    if (!resultBuffer || resultBuffer.length < 1000)
      await replyV1("❌ API tidak mengembalikan gambar yang valid");

    await conn.sendMessage(
      m.chat,
      { image: resultBuffer, caption: \`✨ Hasil AI To Figure (Tanpa Tangan)\` },
      { quoted: m }
    );

    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });

  } catch (e) {
    console.error(e);
    await replyV1(\`❌ Terjadi kesalahan: \${e.message}\`);
  }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:tofigure2",
  commands: ["tofigure2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
