import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mediafire":
{
    const input = String(args[0] || text || '').trim().split(/\\s+/)[0] || '';
    if (!input) return replyV1(\`⚠️ Masukkan link MediaFire.\\nContoh: \${prefix}mediafire https://www.mediafire.com/file/xxxxx/nama.zip\`);

    let mediafireUrl;
    try {
        mediafireUrl = new URL(/^https?:\\/\\//i.test(input) ? input : \`https://\${input}\`);
        const host = mediafireUrl.hostname.toLowerCase().replace(/^www\\./, '');
        if (!(host === 'mediafire.com' || host.endsWith('.mediafire.com') || host === 'mfi.re')) {
            return replyV1('❌ Link harus berasal dari MediaFire atau mfi.re.');
        }
        if (!['http:', 'https:'].includes(mediafireUrl.protocol)) return replyV1('❌ Protokol URL tidak didukung.');
        mediafireUrl.hash = '';
    } catch {
        return replyV1('❌ URL MediaFire tidak valid.');
    }

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
        const pageResponse = await fetch(mediafireUrl.toString(), {
            headers: {
                'accept': 'text/html,application/xhtml+xml',
                'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
            },
            signal: AbortSignal.timeout(18000)
        });
        if (!pageResponse.ok) throw new Error(\`MediaFire membalas HTTP \${pageResponse.status}.\`);
        const html = await pageResponse.text();
        if (html.length > 8 * 1024 * 1024) throw new Error('Halaman MediaFire terlalu besar untuk diproses.');
        const $ = cheerio.load(html);

        let directCandidate = $('#downloadButton').attr('href') || $('a.input.popsok[href]').attr('href') || $('a[aria-label*="Download"][href]').attr('href') || '';
        if (!directCandidate) {
            directCandidate = $('a[href]').map((unused, element) => $(element).attr('href')).get().find(href => {
                try {
                    const u = new URL(href, pageResponse.url || mediafireUrl.toString());
                    return /^download\\d*\\.mediafire\\.com$/i.test(u.hostname);
                } catch { return false; }
            }) || '';
        }
        if (!directCandidate) throw new Error('Tombol unduh langsung tidak ditemukan. Struktur halaman MediaFire mungkin berubah atau link tidak valid.');

        const directUrl = new URL(directCandidate, pageResponse.url || mediafireUrl.toString());
        if (!['http:', 'https:'].includes(directUrl.protocol) || !/^download\\d*\\.mediafire\\.com$/i.test(directUrl.hostname)) {
            throw new Error('Host tautan unduh MediaFire tidak cocok atau tidak aman.');
        }

        const clean = value => String(value || '').replace(/[\\u0000-\\u001f\\u007f]/g, ' ').replace(/\\s+/g, ' ').trim();
        const name = clean($('.intro .filename').text() || $('#downloadButton').attr('download') || directUrl.pathname.split('/').filter(Boolean).pop() || 'mediafire-file').slice(0, 160);
        const size = clean($('.details li:nth-child(1) span').text()) || 'Tidak diketahui';
        const date = clean($('.details li:nth-child(2) span').text()) || 'Tidak diketahui';
        const type = clean($('.intro .filetype').text()) || 'Tidak diketahui';
        const regionClass = clean($('.DLExtraInfo-uploadLocationRegion').attr('data-lazyclass'));
        const flagClass = clean($('.DLExtraInfo-uploadLocation .flag').attr('data-lazyclass'));
        const continentKey = regionClass.match(/continent-([a-z]+)/i)?.[1]?.toLowerCase() || '';
        const flag = flagClass.match(/flag-([a-z]+)/i)?.[1]?.toUpperCase() || 'Tidak diketahui';
        const location = clean($('.DLExtraInfo-uploadLocation .DLExtraInfo-sectionDetails p').text().match(/from (.*?) on/i)?.[1]) || 'Tidak diketahui';
        const continentNames = { af: 'Afrika', an: 'Antarktika', as: 'Asia', eu: 'Eropa', na: 'Amerika Utara', oc: 'Oseania', sa: 'Amerika Selatan' };

        const fileResponse = await axios.get(directUrl.toString(), {
            responseType: 'arraybuffer',
            timeout: 45000,
            maxContentLength: 80 * 1024 * 1024,
            maxBodyLength: 80 * 1024 * 1024,
            headers: { 'user-agent': 'Mozilla/5.0', 'accept': '*/*' }
        });
        const buffer = Buffer.from(fileResponse.data || []);
        if (!buffer.length) throw new Error('File yang diterima kosong.');
        let mime = String(fileResponse.headers?.['content-type'] || '').split(';')[0].trim().toLowerCase();
        try {
            const fileType = (fileTypeModule.default ?? fileTypeModule);
            const detected = typeof fileType.fromBuffer === 'function' ? await fileType.fromBuffer(buffer) : null;
            if (detected?.mime) mime = detected.mime;
        } catch {}
        if (!mime || mime === 'application/octet-stream') mime = 'application/octet-stream';
        const safeName = name.replace(/[\\\\/:*?"<>|]/g, '_') || 'mediafire-file';
        const caption = \`📦 *MediaFire Downloader*\\n\\n📄 Nama: \${safeName}\\n📏 Ukuran: \${size}\\n🗂️ Tipe halaman: \${type}\\n🌍 Benua: \${continentNames[continentKey] || 'Tidak diketahui'}\\n📍 Lokasi: \${location}\\n🏳️ Kode wilayah: \${flag}\\n🔗 Sumber: \${mediafireUrl.toString()}\\n\\n> Created by XnalzNotDev\`;
        await conn.sendMessage(m.chat, { document: buffer, mimetype: mime, fileName: safeName, caption }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[MEDIAFIRE DOWNLOAD ERROR]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1(\`❌ Gagal mengunduh MediaFire. \${String(error?.message || error).slice(0, 260)}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mediafire",
  commands: ["mediafire"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
