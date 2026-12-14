import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "removewm":
{

    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    if (!/image/.test(mime)) return replyV1(\`mana foto nya?\`);

    await replyV1('⏳ Sedang menghapus watermark...');

    let mediaPath;

    try {
        mediaPath = await conn.downloadAndSaveMediaMessage(q);

        const apiResult = await ezremove(mediaPath);

        if (!apiResult.result) {
            return replyV1("❌ Gagal menghapus watermark!");
        }

        const urlHasil = apiResult.result;

        const hasil = await axios.get(urlHasil, { responseType: 'arraybuffer' });

        await conn.sendMessage(m.chat, {
            image: hasil.data,
            caption: ""
        }, { quoted: qtoko });

    } catch (error) {
        console.error('Error di removewm:', error);
        await replyV1(\`❌ Terjadi kesalahan saat memproses gambar.\`);
    } finally {
        if (mediaPath && fs.existsSync(mediaPath)) {
            fs.unlinkSync(mediaPath);
        }
    }

}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:removewm",
  commands: ["removewm"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
