import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hd2":
{
    const q = m.quoted || m;
    const media = q.msg || q;
    const mime = String(media.mimetype || q.mimetype || q.mediaType || '').toLowerCase();
    if (!/^image\\//.test(mime) && !/^video\\//.test(mime)) {
        return replyV1(\`✨ HD2 — PENINGKATAN MEDIA\\n\\nBalas foto atau video yang ingin ditingkatkan, lalu ketik \${prefix}hd2.\\n\\n🖼️ Foto: pilih 2x atau 4x\\n🎬 Video: pilih 720p, 1080p, 2K, atau 4K\\n\\n⏳ Pilihan tombol berlaku 3 menit.\`);
    }
    const option = String(args[0] || '').toLowerCase().replace(/p$/, '').replace(/x$/, '');
    if (!args[0]) {
        try {
            return await cacheHd2MediaAndShowButtons(q, mime);
        } catch (error) {
            console.error('[HD2 MENU ERROR]', error?.stack || error);
            return replyV1(\`❌ Tidak bisa menyiapkan pilihan HD. \${error?.message || 'Coba kirim ulang medianya.'}\`);
        }
    }
    if (conn.hd2Busy?.has(m.sender)) return replyV1('⏳ Proses HD kamu masih berjalan. Tunggu sampai selesai, ya.');
    try {
        const buffer = await downloadHd2MediaBuffer(q);
        const limit = /^image\\//.test(mime) ? 18 * 1024 * 1024 : 42 * 1024 * 1024;
        if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Media gagal diunduh dari pesan.');
        if (buffer.length > limit) throw new Error(/^image\\//.test(mime) ? 'Foto maksimal 18 MB.' : 'Video maksimal 42 MB.');
        return await runHd2Enhancement(buffer, mime, option, m);
    } catch (error) {
        console.error('[HD2 ERROR]', error?.stack || error);
        return replyV1(\`❌ Proses HD gagal. \${error?.message || 'Coba lagi dengan file yang lebih kecil atau resolusi lebih rendah.'}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hd2",
  commands: ["hd2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
