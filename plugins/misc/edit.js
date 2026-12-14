import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "edit":
{
    let mediaPath;
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    if (!/image/.test(mime)) {
        return replyV1(\`⚠️ _Reply sebuah gambar dengan caption *\${cmd}aiedit <prompt>*_\\n\\nContoh: \${cmd}l ubah jadi anime\`);
    }

    if (!text) {
        return replyV1(\`⚠️ Masukkan perintah edit (prompt)!\\n\\nContoh: \${cmd} ubah jadi sketsa pensil\`);
    }

    await replyV1('Loading...');

    try {

        mediaPath = await conn.downloadAndSaveMediaMessage(q);
        let media = mediaPath;
        let directLink = String(await uploaden(media)).replace(/%2f/gi, '/');

        const apiUrl = \`https://api-faa.my.id/faa/editfoto?url=\${encodeURIComponent(directLink)}&prompt=\${encodeURIComponent(text)}\`;

        const response = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 90000 });
        const imageBuffer = Buffer.from(response.data);

        const finalCaption = \`Nih wir!! Gacor ga?! 😝🔥\\n\\n*PROMPT:*\\n_"\${text}"_\`;

        await conn.sendMessage(m.chat, {
            image: imageBuffer,
            caption: ""
        }, { quoted: qtoko });

    } catch (error) {
        const diagnostic = { command: String(command || 'unknown'), code: error?.code || null, status: error?.response?.status || null, message: String(error?.response?.data?.message || error?.message || 'unknown').slice(0, 180) };
        console.error('[XERYUU FAA IMAGE ERROR]', diagnostic);
        const apiStatus = diagnostic.status ? 'HTTP ' + diagnostic.status : ['ENOTFOUND', 'EAI_AGAIN'].includes(diagnostic.code) ? 'DNS API tidak ter-resolve' : (diagnostic.code === 'ECONNABORTED' || diagnostic.code === 'ETIMEDOUT') ? 'API timeout' : 'kode ' + (diagnostic.code || 'tidak diketahui');
        await replyV1('❌ Gagal memproses gambar. Detail: ' + apiStatus + '. Provider tidak diganti otomatis.');
    } finally {
        if (mediaPath && fs.existsSync(mediaPath)) {
            fs.unlinkSync(mediaPath);
        }
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:edit",
  commands: ["edit"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
