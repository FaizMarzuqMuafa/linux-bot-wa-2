import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "gethtml":
{
    if (!isCreator) return replyV1(mess.owner);
    if (!text) return replyV1("❗ Masukkan domain atau URL");

    try {
        let res = await fetch(text);
        if (!res.ok) return replyV1("❌ Gagal mengambil data dari URL tersebut");
        let html = await res.text();

        const dirPath = path.join(__dirname, "./library/database/sampah/html_dump.html");
        if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });

        const filePath = path.join(dirPath, "html_dump.html");
        fs.writeFileSync(filePath, html);

        await conn.sendMessage(m.chat, {
            document: fs.readFileSync(filePath),
            mimetype: "text/html",
            fileName: "source.html"
        }, { quoted: m });

        fs.unlinkSync(filePath); // hapus setelah terkirim
    } catch (e) {
        console.error(e);
        await replyV1("❌ Terjadi kesalahan saat mengambil HTML\\n" + e.message);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:gethtml",
  commands: ["gethtml"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
