import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "capcutdl":
{
  const capcutInput = String(args[0] || text || '').trim().split(/\\s+/)[0] || '';
  if (!capcutInput) return replyV1(\`Contoh: \${prefix}capcut https://www.capcut.com/tv2/xxxxx\`);
  let capcutUrl;
  try {
    capcutUrl = new URL(/^https?:\\/\\//i.test(capcutInput) ? capcutInput : \`https://\${capcutInput}\`);
    const host = capcutUrl.hostname.toLowerCase().replace(/^www\\./, '');
    if (!['capcut.com'].some(domain => host === domain || host.endsWith(\`.\${domain}\`))) {
      return replyV1('❌ Link harus berasal dari capcut.com.');
    }
  } catch {
    return replyV1('❌ URL CapCut tidak valid.');
  }

  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
    const { data } = await axios.post('https://3bic.com/api/download', { url: capcutUrl.toString() }, {
      headers: {
        accept: 'application/json, text/plain, */*',
        'content-type': 'application/json',
        'user-agent': 'Mozilla/5.0'
      },
      timeout: 30000,
      maxContentLength: 5 * 1024 * 1024
    });

    let videoUrl = data?.originalVideoUrl || data?.videoUrl || data?.downloadUrl || data?.url || data?.result?.originalVideoUrl || data?.result?.videoUrl || data?.result?.url || '';
    if (typeof videoUrl !== 'string' || !videoUrl.trim()) throw new Error(data?.message || 'API CapCut tidak mengembalikan tautan video.');
    videoUrl = videoUrl.trim();

    const markerIndex = videoUrl.indexOf('/api/cdn/');
    if (markerIndex >= 0) {
      const encoded = videoUrl.slice(markerIndex + '/api/cdn/'.length).split(/[?#]/, 1)[0];
      try {
        const decoded = Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8').trim();
        if (/^https?:\\/\\//i.test(decoded)) videoUrl = decoded;
      } catch {}
    } else if (!/^https?:\\/\\//i.test(videoUrl)) {
      try {
        const decoded = Buffer.from(videoUrl.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8').trim();
        if (/^https?:\\/\\//i.test(decoded)) videoUrl = decoded;
      } catch {}
    }
    let finalUrl;
    try { finalUrl = new URL(videoUrl); } catch { throw new Error('Tautan CDN video CapCut tidak valid.'); }
    if (!['http:', 'https:'].includes(finalUrl.protocol)) throw new Error('Protokol tautan video CapCut tidak didukung.');

    await conn.sendMessage(m.chat, { video: { url: finalUrl.toString() }, caption: '🎬 *CapCut Downloader*\\n✅ Video berhasil diproses.' }, { quoted: m });
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
  } catch (error) {
    console.error('[CAPCUT DOWNLOAD ERROR]', error?.stack || error);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    return replyV1(\`❌ Gagal mengunduh video CapCut. \${String(error?.message || error).slice(0, 240)}\`);
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:capcutdl",
  commands: ["capcutdl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
