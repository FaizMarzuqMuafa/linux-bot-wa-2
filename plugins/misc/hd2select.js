import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hd2select":
{
    conn.hd2Pending = conn.hd2Pending || new Map();
    const key = getHd2SessionKey();
    pruneHd2Pending(conn.hd2Pending);
    const pending = conn.hd2Pending.get(key);
    if (!pending || pending.expiresAt <= Date.now()) {
        conn.hd2Pending.delete(key);
        return replyV1(\`⌛ Pilihan HD sudah kedaluwarsa. Balas foto/video dengan \${prefix}hd2 untuk membuka tombol baru.\`);
    }
    if (conn.hd2Busy?.has(m.sender)) return replyV1('⏳ Proses HD kamu masih berjalan. Tunggu sampai selesai, ya.');
    const option = String(args[0] || '').toLowerCase().replace(/p$/, '').replace(/x$/, '');
    if (/^image\\//.test(pending.mime) && !['2', '4'].includes(option)) {
        return replyV1(\`Untuk foto, pilih \${prefix}hd2select 2x atau \${prefix}hd2select 4x.\`);
    }
    if (/^video\\//.test(pending.mime) && !['720', '1080', '2k', '1440', '4k', '2160'].includes(option)) {
        return replyV1(\`Untuk video, pilih \${prefix}hd2select 720p / 1080p / 2k / 4k.\`);
    }
    conn.hd2Pending.delete(key);
    return runHd2Enhancement(pending.buffer, pending.mime, option, m);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hd2select",
  commands: ["hd2select"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
