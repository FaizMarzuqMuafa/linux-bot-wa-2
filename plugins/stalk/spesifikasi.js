import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spesifikasi":
{
    if (!text) return replyV1(\`📱 Contoh: \${prefix + command} Samsung Galaxy A55\\nSumber: Carisinyal; hasil bergantung pada struktur situs dan ketersediaan datanya.\`);
    try {
        const searchResponse = await axios.get('https://carisinyal.com/', {
            params: { s: text }, timeout: 12000, maxContentLength: 4 * 1024 * 1024,
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Xeryuu-MD phone-spec search)', Accept: 'text/html' }
        });
        const $search = cheerio.load(searchResponse.data);
        const results = [];
        $search('.oxy-post').each((unused, element) => {
            const title = $search(element).find('.oxy-post-title').text().trim();
            const url = $search(element).find('.oxy-post-title').attr('href');
            if (title && url && /^https:\\/\\/carisinyal\\.com\\//i.test(url)) results.push({ title, url });
        });
        if (!results.length) {
            $search('a[href]').each((unused, element) => {
                const title = $search(element).text().trim(); const url = $search(element).attr('href');
                if (title && url && /carisinyal\\.com\\//i.test(url) && /ponsel|hp|samsung|oppo|vivo|xiaomi|iphone|infinix|realme/i.test(\`\${title} \${url}\`) && results.length < 5) results.push({ title, url });
            });
        }
        if (!results.length) return replyV1(\`❌ Tidak ada hasil yang dapat diparse untuk “\${text}”. Struktur halaman Carisinyal mungkin berubah; coba merk/model lebih spesifik.\`);
        const phone = results[0];
        const detailResponse = await axios.get(phone.url, { timeout: 12000, maxContentLength: 5 * 1024 * 1024, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Xeryuu-MD phone-spec search)' } });
        const $detail = cheerio.load(detailResponse.data);
        const title = $detail('h1').first().text().trim() || phone.title;
        const description = $detail('meta[name="description"]').attr('content') || '';
        const image = $detail('meta[property="og:image"]').attr('content') || '';
        const specs = [];
        $detail('table tr').each((unused, element) => {
            const cells = $detail(element).find('th,td').map((i, cell) => $detail(cell).text().trim()).get().filter(Boolean);
            if (cells.length >= 2 && specs.length < 24) specs.push(\`\${cells[0]}: \${cells.slice(1).join(' / ')}\`);
        });
        const caption = \`📱 SPESIFIKASI \${title.toUpperCase()}\\n\\n\${description.slice(0, 450)}\\n\\n\${specs.length ? specs.join('\\n') : 'Tabel spesifikasi tidak terbaca dari halaman ini.'}\\n\\nSumber: \${phone.url}\`;
        if (image && /^https:\\/\\//i.test(image)) await conn.sendMessage(m.chat, { image: { url: image }, caption }, { quoted: m });
        else await replyV1(caption);
        return;
    } catch (error) { console.error('[SPEKHP]', error?.message || error); return replyV1(\`❌ Pencarian spesifikasi HP gagal: \${String(error?.message || error).slice(0, 180)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:spesifikasi",
  commands: ["spesifikasi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
