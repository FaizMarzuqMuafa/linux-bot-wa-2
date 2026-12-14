import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ig":
{
  let instagramUrl;
  try {
    instagramUrl = normalizeInstagramPostUrl(text);
  } catch (validationError) {
    return replyV1(\`❌ \${String(validationError?.message || validationError)}\`);
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
  try {
    const scraprResult = await extractScrapr(instagramUrl, 'instagram', { maxMethods: 4, timeoutMs: 14000 });
    const mediaCount = Number(scraprResult.raw?.itemCount || scraprResult.raw?.mediaCount || 0);
    const rawItemsCount = Array.isArray(scraprResult.raw?.items) ? scraprResult.raw.items.length : 0;
    const explicitCarousel = /carousel|album|multiple/i.test(String(scraprResult.raw?.type || scraprResult.type || '')) || mediaCount > 1 || rawItemsCount > 1;
    const downloadTypes = new Set((scraprResult.downloads || []).map(item => String(item.type || '').toLowerCase()).filter(Boolean));
    scraprResult.sendAllDownloads = explicitCarousel || downloadTypes.size > 1;
    await sendScraprToWhatsApp(conn, m, scraprResult);
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    return;
  } catch (scraprError) {
    console.warn('[SCRAPR INSTAGRAM FALLBACK]', scraprError?.stack || scraprError?.message || scraprError);
  }

  try {
    const axios = (axiosModule.default ?? axiosModule);
    const cheerio = (cheerioModule.default ?? cheerioModule);
    const response = await axios.get('https://snapdownloader.com/tools/instagram-downloader/download', {
      params: { url: instagramUrl },
      timeout: 20000,
      maxContentLength: 8 * 1024 * 1024,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        'Referer': 'https://snapdownloader.com/'
      }
    });

    const payload = response.data;
    const $ = cheerio.load(typeof payload === 'string' ? payload : JSON.stringify(payload || {}));
    const titleFromPage = $('meta[property="og:title"]').attr('content') || $('title').first().text().trim() || 'Instagram Media';
    const mediaResults = [];
    const pushMedia = (rawUrl, rawType = '', rawTitle = '') => {
      if (typeof rawUrl !== 'string' || !rawUrl.trim()) return;
      let resolved;
      try { resolved = new URL(rawUrl.trim(), 'https://snapdownloader.com'); } catch { return; }
      if (!['http:', 'https:'].includes(resolved.protocol)) return;
      const mediaHost = resolved.hostname.toLowerCase();
      if (mediaHost === 'instagram.com' || mediaHost.endsWith('.instagram.com') || mediaHost === 'snapdownloader.com' || mediaHost.endsWith('.snapdownloader.com')) return;
      if (!mediaResults.some(item => item.url === resolved.toString())) {
        const hint = \`\${rawType} \${resolved.pathname}\`.toLowerCase();
        const type = /video|reel|mp4|mov|webm/.test(hint) ? 'video' : (/image|photo|picture|jpg|jpeg|png|webp/.test(hint) ? 'image' : 'video');
        mediaResults.push({ url: resolved.toString(), type, title: String(rawTitle || titleFromPage).replace(/[\\r\\n\\t]+/g, ' ').trim().slice(0, 140) || 'Instagram Media' });
      }
    };

    if (typeof payload === 'object' && payload) {
      const visited = new Set();
      const scan = (value, depth = 0, hint = '') => {
        if (!value || depth > 6 || mediaResults.length >= 10) return;
        if (typeof value === 'string') {
          if (/thumb|preview|cover|avatar|poster|profile/i.test(hint)) return;
          if (/^https?:\\/\\//i.test(value) && /(?:download|media|video|image|url|src|file)/i.test(hint)) pushMedia(value, hint);
          return;
        }
        if (typeof value !== 'object' || visited.has(value)) return;
        visited.add(value);
        if (Array.isArray(value)) { for (const item of value) scan(item, depth + 1, hint); return; }
        for (const [key, item] of Object.entries(value)) scan(item, depth + 1, key);
      };
      scan(payload);
    }

    $('.download-item').each((i, element) => {
      const item = $(element);
      const kind = \`\${item.find('.type').text()} \${item.attr('data-type') || ''} \${item.attr('class') || ''}\`.toLowerCase();
      const label = item.find('.type').text().trim() || item.find('.title, .name').first().text().trim() || titleFromPage;
      const href = item.find('.btn-download[href], a[download][href], a[href]').map((unused, anchor) => $(anchor).attr('href')).get().find(Boolean);
      const dataUrl = item.find('[data-videourl], [data-url], [data-href]').map((unused, element) => $(element).attr('data-videourl') || $(element).attr('data-url') || $(element).attr('data-href')).get().find(Boolean);
      pushMedia(href || dataUrl, kind, label);
    });

    if (!mediaResults.length) {
      $('a.btn-download[href], a.download-btn[href], a[download][href]').each((unused, anchor) => {
        const href = $(anchor).attr('href');
        const label = \`\${$(anchor).text()} \${$(anchor).attr('class') || ''}\`;
        pushMedia(href, label, $(anchor).text().trim() || titleFromPage);
      });
    }

    if (!mediaResults.length) throw new Error('Provider cadangan tidak menemukan tautan media. Postingan mungkin privat, sudah dihapus, atau layanan downloader sedang berubah.');
    let sent = 0;
    for (const item of mediaResults.slice(0, 10)) {
      try {
        await sendScraprToWhatsApp(conn, m, {
          platform: 'instagram',
          title: item.title || titleFromPage,
          type: item.type,
          downloads: [{ url: item.url, type: item.type, quality: '', filename: '' }],
          resultUrl: '',
          isResolver: false
        });
        sent++;
      } catch (sendError) {
        console.warn('[INSTAGRAM MEDIA SEND ERROR]', sendError?.message || sendError);
      }
    }
    if (!sent) throw new Error('Tautan media ditemukan, tetapi media gagal dikirim ke WhatsApp.');
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
  } catch (error) {
    console.error('[INSTAGRAM DOWNLOAD ERROR]', error?.stack || error);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    return replyV1(\`❌ Gagal mengunduh media Instagram. Pastikan postingan bersifat publik, lalu coba lagi nanti.\\nDetail: \${String(error?.message || error).slice(0, 260)}\`);
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ig",
  commands: ["ig"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
