/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileP = promisify(execFile);

const BASE = 'https://nekopoi.care';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const CATEGORIES = {
  hentai: 'hentai',
  '2d': '2d-animation',
  '2danimation': '2d-animation',
  '3d': '3d-hentai',
  '3dhentai': '3d-hentai',
  jav: 'jav',
  javcosplay: 'jav-cosplay',
};

function headers(extra = {}) {
  return { 'User-Agent': UA, Referer: BASE + '/', Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', ...extra };
}

async function get(url, hdrs = headers()) {
  const res = await fetch(url, { headers: hdrs });
  const text = await res.text();
  if (res.status !== 200) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return text;
}

function normalizeUrl(u) {
  return String(u).replace(/\s+/g, '').trim();
}

function browserHeaders() {
  return [
    '-H', 'sec-ch-ua: "Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    '-H', 'sec-ch-ua-mobile: ?0',
    '-H', 'sec-ch-ua-platform: "Windows"',
    '-H', 'sec-fetch-dest: iframe',
    '-H', 'sec-fetch-mode: navigate',
    '-H', 'sec-fetch-site: same-origin',
    '-H', 'sec-fetch-user: ?1',
    '-H', 'Upgrade-Insecure-Requests: 1',
    '-H', 'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    '-H', 'Accept-Language: en-US,en;q=0.9',
  ];
}

async function getWithCurl(url, referer = BASE + '/', xhr = false, opts = {}) {
  const jar = opts.cookie ? ['-b', opts.cookie, '-c', opts.cookie] : [];
  const args = [
    '-sL', '--max-time', '40',
    '-A', opts.ua || UA,
    '-e', referer,
    '-H', 'Accept: */*',
    ...(opts.browser ? browserHeaders() : []),
    ...jar,
    ...(opts.http11 ? ['--http1.1'] : []),
  ];
  if (xhr) args.push('-H', 'X-Requested-With: XMLHttpRequest');
  args.push(url);
  const { stdout } = await execFileP('curl', args, { maxBuffer: 64 * 1024 * 1024 });
  return stdout;
}

function dec(html) {
  return html
    .replace(/&#8211;/g, '\u2013')
    .replace(/&#8212;/g, '\u2014')
    .replace(/&#8230;/g, '\u2026')
    .replace(/&#8216;/g, '\u2018')
    .replace(/&#8217;/g, '\u2019')
    .replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D')
    .replace(/&#8226;/g, '\u2022')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#\d+;/g, m => String.fromCharCode(parseInt(m.slice(2, -1), 10)));
}

function stripTags(s) {
  return dec(s).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function firstMatch(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : null;
}

function extractBgImage(html) {
  const m = html.match(/background-image:\s*url\('([^']+)'\)/);
  return m ? m[1] : null;
}

function pagination(html) {
  const m = html.match(/href="([^"]*\/page\/2\/)"[^>]*>2</);
  if (m) return m[1];
  const n = html.match(/class="page-numbers current">(\d+)</);
  const links = [...html.matchAll(/class="page-numbers"[^>]*href="([^"]*\/page\/(\d+)\/)"[^>]*>(\d+)</g)].map(x => ({ url: x[1], page: parseInt(x[2], 10) }));
  if (!links.length) return null;
  const lastPage = Math.max(...links.map(x => x.page));
  const current = n ? parseInt(n[1], 10) : 1;
  const nextLink = links.find(x => x.page === current + 1);
  return { current, lastPage, next: nextLink ? nextLink.url : null, pages: links.map(x => x.url) };
}

function parseTooltip(titleHtml) {
  const out = {};
  const fields = {
    'Nama Jepang': 'japanese_title',
    'Produser': 'producers',
    'Tipe': 'type',
    'Status': 'status',
    'Genre': 'genres',
    'Durasi': 'duration',
    'Skor': 'score',
  };
  for (const [label, key] of Object.entries(fields)) {
    const m = titleHtml.match(new RegExp(`<b>${label}</b>:\\s*([^<]+)`));
    if (m) out[key] = dec(m[1]).trim();
  }
  if (out.genres) out.genres = out.genres.split(',').map(s => s.trim());
  if (out.score) out.score = parseFloat(out.score);
  const img = titleHtml.match(/<img src="([^"]+)" class="nk-tooltip-img"/);
  if (img) out.cover_url = img[1];
  const h2 = titleHtml.match(/<h2>([^<]+)<\/h2>/);
  if (h2) out.title = dec(h2[1]);
  return out;
}

function parseSeriesLink(a) {
  const href = a.match(/href='([^']+)'/);
  const title = a.match(/'>(.*?)<\/a>/) || a.match(/>([^<]+)<\/a>/);
  return {
    title: title ? dec(title[1]).trim() : null,
    url: href ? href[1] : null,
  };
}

async function parseSeriesCard(itemHtml) {
  const a = itemHtml.match(/<a[^>]*>/);
  const info = {};
  const href = a ? (a[0].match(/href=['"]([^'"]+)/) || [])[1] : null;
  const ot = a ? (a[0].match(/original-title='([\s\S]*?)'\s*>/) || [])[1] : null;
  if (ot) Object.assign(info, parseTooltip(ot));
  const thumb = extractBgImage(itemHtml);
  if (thumb) info.cover_url = thumb;
  const t = itemHtml.match(/<div class="title">(.*?)<\/div>/);
  if (t) info.title = dec(t[1]).trim();
  if (a && !info.title) info.title = stripTags(itemHtml).slice(0, 100) || null;
  return { ...info, url: href };
}

function parseEpisodeCards(html) {
  const cards = [];
  const re = /<a href="([^"]+)" class="nk-episode-card">([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const badge = firstMatch(m[2], /class="nk-episode-badge">([^<]+)</);
    const title = firstMatch(m[2], /class="nk-episode-card-title">([^<]+)</);
    const date = firstMatch(m[2], /class="nk-episode-card-date">([\s\S]*?)<\/span>/);
    cards.push({
      episode: badge ? badge.trim() : null,
      title: title ? dec(title).trim() : null,
      date: date ? stripTags(date) : null,
      thumb: extractBgImage(m[2]),
      url: m[1],
      stream: `node nekopoi.js episode ${m[1]}`,
    });
  }
  return cards;
}

async function cmdHome() {
  const html = await get(BASE + '/');

  const ticker = [];
  const tRe = /<a class="nk-series-link nk-tooltip" href='([^']+)' rel='(\d+)' original-title='([\s\S]*?)'>([^<]+)<\/a>/g;
  let m;
  while ((m = tRe.exec(html))) {
    ticker.push({ ...parseTooltip(m[3]), title: dec(m[4]), url: m[1], post_id: parseInt(m[2], 10) });
  }

  const hentaiGrid = [];
  const gRe = /<li>\s*<a class='nk-series-link[^']*' href='([^']+)' rel='(\d+)' original-title='([\s\S]*?)'>\s*<div class="nk-hentai-thumb"[^>]*>([\s\S]*?)<div class="title">(.*?)<\/div><\/a>/g;
  while ((m = gRe.exec(html))) {
    hentaiGrid.push({ ...parseTooltip(m[3]), title: dec(m[5]).trim(), url: m[1], post_id: parseInt(m[2], 10) });
  }

  const episodes = parsePostCards(html);

  const jav = [];
  const jChunks = html.split('<div class="nk-jav-meta">').slice(1);
  for (const chunk of jChunks) {
    const block = chunk.slice(0, chunk.indexOf('</div>', chunk.indexOf('</h2>') + 5));
    const a = block.match(/<a href="([^"]+)" title="[^"]*">/);
    const h2 = block.match(/<h2>([\s\S]*?)<\/h2>/);
    if (!a || !h2) continue;
    const date = firstMatch(block, /dashicons-calendar-alt"><\/span>([^<]+)</);
    const before = html.slice(0, html.indexOf('<div class="nk-jav-meta">'));
    const lastThumb = before.lastIndexOf('nk-grid-thumb" style="background-image: url(');
    jav.push({
      title: stripTags(h2[1]),
      url: a[1],
      date: date ? date.trim() : null,
      thumb: lastThumb !== -1 ? extractBgImage(before.slice(lastThumb, lastThumb + 300)) : null,
    });
  }

  const info = [];
  const iChunks = html.split('<div class="nk-post-card">').slice(1);
  for (const chunk of iChunks) {
    const block = chunk.slice(0, chunk.indexOf('</div>', chunk.indexOf('nk-post-meta')));
    const h2 = block.match(/<h2><a href="([^"]+)">([\s\S]*?)<\/a><\/h2>/);
    if (!h2) continue;
    if (!/selamat-tahun|anniversary|ulang-tahun|hut-ri|tahun-baru/i.test(h2[1])) continue;
    const date = firstMatch(block, /dashicons-calendar-alt"><\/span>([^<]+)</);
    info.push({ title: stripTags(h2[2]), url: h2[1], date: date ? date.trim() : null, thumb: extractBgImage(block) });
  }

  return {
    source: BASE + '/',
    scraped_at: new Date().toISOString(),
    recommended: ticker,
    latest_hentai: hentaiGrid,
    latest_episodes: episodes,
    latest_jav: jav.length ? jav : undefined,
    info_terkini: info.length ? info : undefined,
    pagination: pagination(html),
  };
}

function parsePostCards(html) {
  const episodes = [];
  const chunks = html.split('<div class="nk-post-card">').slice(1);
  for (const chunk of chunks) {
    const end = chunk.indexOf('</div>\n</div>');
    const block = end !== -1 ? chunk.slice(0, end) : chunk.slice(0, chunk.indexOf('</div>', chunk.indexOf('nk-post-meta')));
    const h2 = block.match(/<h2><a href="([^"]+)">([\s\S]*?)<\/a><\/h2>/);
    if (!h2) continue;
    const date = firstMatch(block, /dashicons-calendar-alt"><\/span>([^<]+)</);
    episodes.push({ title: stripTags(h2[2]), url: h2[1], date: date ? date.trim() : null, thumb: extractBgImage(block) });
  }
  return episodes;
}

function parseSearchItems(html) {
  const items = [];
  const re = /<a href="([^"]+)" class="nk-search-item">([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const h2 = firstMatch(m[2], /<h2>([\s\S]*?)<\/h2>/);
    const genres = firstMatch(m[2], /class="nk-search-genres">([\s\S]*?)<\/span>/);
    const desc = firstMatch(m[2], /class="nk-search-desc">([\s\S]*?)<\/p>/);
    items.push({
      title: h2 ? stripTags(h2) : null,
      url: m[1],
      thumb: extractBgImage(m[2]),
      genres: genres ? dec(genres).trim() : '',
      description: desc ? stripTags(desc) : '',
    });
  }
  return items;
}

async function cmdSearchResults(url, label) {
  const html = await get(url);
  const items = parseSearchItems(html);
  return {
    source: url,
    scraped_at: new Date().toISOString(),
    label,
    count: items.length,
    results: items,
    pagination: pagination(html),
  };
}

async function cmdCategory(args) {
  const raw = args.get('_') || '';
  const name = /^\d+$/.test(raw) ? null : (raw || null);
  const fallback = args.get('command') || 'hentai';
  const cat = CATEGORIES[(name || fallback).toLowerCase()];
  if (!cat) throw new Error(`Kategori tidak dikenal: ${name || fallback}. Opsi: ${Object.keys(CATEGORIES).join(', ')}`);
  const page = parseInt(args.get('page') || '1', 10);
  const url = page === 1 ? `${BASE}/category/${cat}/` : `${BASE}/category/${cat}/page/${page}/`;
  return cmdSearchResults(url, `category:${cat}`);
}

async function cmdLatest(args) {
  const page = parseInt(args.get('page') || '1', 10);
  const url = page === 1 ? BASE + '/' : `${BASE}/page/${page}/`;
  const html = await get(url);
  const episodes = parsePostCards(html);
  return {
    source: url,
    scraped_at: new Date().toISOString(),
    label: 'latest',
    count: episodes.length,
    results: episodes,
    pagination: pagination(html),
  };
}

async function cmdSearch(args) {
  const q = args.get('query') || args.get('search') || args.get('_');
  if (!q) throw new Error('Gunakan: node nekopoi.js search <keyword>');
  const url = `${BASE}/?s=${encodeURIComponent(q)}&post_type=anime`;
  return cmdSearchResults(url, `search:${q}`);
}

async function cmdGenre(args) {
  const slug = args.get('_') || args.get('slug');
  if (!slug) throw new Error('Gunakan: node nekopoi.js genre <slug> [page]');
  const page = parseInt(args.get('page') || '1', 10);
  const url = page === 1 ? `${BASE}/genres/${slug}/` : `${BASE}/genres/${slug}/page/${page}/`;
  return cmdSearchResults(url, `genre:${slug}`);
}

async function cmdGenres() {
  const html = await get(BASE + '/genre-list/');
  const list = [];
  const re = /<li><a href="https:\/\/nekopoi\.care\/genres\/([a-z0-9-]+)\/" title="[^"]*">([^<]+)<\/a><\/li>/g;
  let m;
  while ((m = re.exec(html))) {
    list.push({ name: dec(m[2]).trim(), slug: m[1], browse: `node nekopoi.js genre ${m[1]}` });
  }
  return { source: BASE + '/genre-list/', scraped_at: new Date().toISOString(), genres_count: list.length, genres: list };
}

async function cmdList(args) {
  const which = (args.get('_') || 'hentai').toLowerCase();
  if (!['hentai', 'jav'].includes(which)) throw new Error('Gunakan: node nekopoi.js list hentai|jav');
  const url = which === 'jav' ? `${BASE}/jav-list/` : `${BASE}/hentai-list/`;
  const html = await get(url);
  const groups = [];
  const gRe = /<div class='nk-az-group'>([\s\S]*?)(?=<div class='nk-az-group'>|$)/g;
  let gm;
  while ((gm = gRe.exec(html))) {
    const letter = firstMatch(gm[1], /class='nk-az-letter'><a name='[^']*'>([^<]+)<\/a><\/div>/);
    const items = [];
    const iRe = /<a class="nk-series-link[^"]*" rel="(\d+)" href="([^"]+)"(?: original-title='([\s\S]*?)')?(?: title="([^"]*)")?[^>]*>([\s\S]*?)<\/a>/g;
    let im;
    while ((im = iRe.exec(gm[1]))) {
      const tooltip = im[3] ? parseTooltip(im[3]) : {};
      items.push({
        ...tooltip,
        title: stripTags(im[5]) || dec(im[4] || '').trim() || null,
        url: im[2],
        post_id: parseInt(im[1], 10),
      });
    }
    groups.push({ letter: letter ? letter.trim() : null, series: items });
  }
  return {
    source: url,
    scraped_at: new Date().toISOString(),
    type: which,
    series_count: groups.reduce((s, g) => s + g.series.length, 0),
    groups,
  };
}

async function cmdSeries(args) {
  const slug = args.get('_') || args.get('slug');
  if (!slug) throw new Error('Gunakan: node nekopoi.js series <slug>');
  const url = /^https?:\/\//.test(slug) ? slug : `${BASE}/hentai/${slug}/`;
  const html = await get(url);

  const infoTitle = firstMatch(html, /<h1>Informasi Anime[^<]*<span class="nk-views-count">[\s\S]*?<\/span><\/h1>/) !== null;
  const views = firstMatch(html, /nk-views-count">[\s\S]*?<\/span> (\d+) kali/);
  const poster = firstMatch(html, /nk-series-poster" style="background-image: url\('([^']+)'\)/);
  const synopsis = firstMatch(html, /<span class="nk-series-synopsis"><b>[\s\S]*?<\/b>\s*([\s\S]*?)<\/span>/);

  const meta = {};
  const liRe = /<li><b>([^<]+)<\/b>: ([\s\S]*?)<\/li>/g;
  let m;
  while ((m = liRe.exec(html))) {
    const key = m[1].trim();
    const val = stripTags(m[2]);
    if (key === 'Genre') {
      const gRe2 = /href="https:\/\/nekopoi\.care\/genres\/([a-z0-9-]+)\/" rel="tag">([^<]+)<\/a>/g;
      const genres = [];
      let gm;
      while ((gm = gRe2.exec(m[2]))) genres.push({ name: dec(gm[2]).trim(), slug: gm[1] });
      meta.genres = genres;
    } else if (key === 'Skor') {
      meta.score = parseFloat(val);
    } else if (key === 'Episode') {
      meta.episode_count = parseInt(val, 10) || null;
    } else {
      meta[key.toLowerCase()] = val;
    }
  }

  const latestEpisode = firstMatch(html, /<div class="latestepisode">\s*([\s\S]*?)<\/div>/);
  const latestUrl = firstMatch(html, /<div class="latestnow"><a href="([^"]+)">Unduh<\/a><\/div>/);

  const episodes = parseEpisodeCards(html);
  const sidebarRecommended = [];
  const sRe = /<a class="nk-series-link nk-tooltip" href='([^']+)' rel='(\d+)' original-title='([\s\S]*?)'>([^<]+)<\/a>/g;
  while ((m = sRe.exec(html))) {
    sidebarRecommended.push({ ...parseTooltip(m[3]), title: dec(m[4]), url: m[1] });
  }

  const title = firstMatch(html, /<h2>Unduh "([^"]+)" Indonesian Subbed\/Dubbed Online<\/h2>/);

  return {
    source: url,
    scraped_at: new Date().toISOString(),
    title: title ? dec(title) : null,
    views: views ? parseInt(views.replace(/\D/g, ''), 10) : null,
    poster,
    synopsis: synopsis ? stripTags(synopsis) : '',
    info: meta,
    latest_episode: latestEpisode ? { episode: stripTags(latestEpisode), url: latestUrl } : null,
    episodes_count: episodes.length,
    episodes,
    related: sidebarRecommended.slice(0, 12),
    series_ke_episode: 'node nekopoi.js episode <url episode>',
  };
}

async function probeStream(url) {
  if (!url) return null;
  let stdout = '';
  try {
    ({ stdout } = await execFileP('curl', [
      '-sL', '--max-time', '25', '-A', UA,
      '-e', 'https://playmogo.com/',
      '-H', 'Upgrade-Insecure-Requests: 1',
      '-H', 'Range: bytes=0-200',
      '-o', '/dev/null',
      '-w', '%{http_code}|%{content_type}|%{size_download}|%{url_effective}',
      url,
    ], { maxBuffer: 1024 * 1024 }));
  } catch (err) {
    stdout = (err.stdout || '') || '0||0|';
  }
  const [code, ctype, size, eff] = stdout.split('|');
  return {
    http_code: parseInt(code, 10) || 0,
    content_type: ctype || null,
    reachable: (code === '200' || code === '206') && (ctype || 'video/mp4').startsWith('video'),
    final_url: eff || null,
    note: (code === '000' || !code || !code || stdout === '0||0|')
      ? 'stream host tidak terjangkau dari IP ini (kemungkinan diblokir jaringan) — link tetap valid, coba jaringan lain'
      : null,
  };
}

async function resolvePlaymogo(embedUrl, id) {
  embedUrl = normalizeUrl(embedUrl);
  const jar = '/tmp/plm_' + Date.now() + '_' + Math.random().toString(36).slice(2) + '.txt';
  const strategies = [
    { fn: () => getWithCurl(embedUrl, embedUrl, false, { ua: UA, browser: true, cookie: jar }), label: 'curl-browser' },
    { fn: () => getWithCurl(embedUrl, embedUrl, false, { ua: UA, browser: true, cookie: jar, http11: true }), label: 'curl-browser-http11' },
    { fn: () => getWithCurl(embedUrl, embedUrl, false, { ua: UA }), label: 'curl-desktop' },
    { fn: () => get(embedUrl), label: 'fetch-desktop' },
  ];
  let html = '';
  let lastErr = null;
  for (const s of strategies) {
    try {
      const out = await s.fn();
      if (out) {
        html = out;
        if (html.includes('pass_md5')) break;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  const pass = firstMatch(html, /(\/pass_md5\/[a-z0-9-]+\/[a-z0-9]+)'/);
  if (!pass) {
    const blocked = !html || /just a moment|cf-browser-verification|attention required|uamredirect/i.test(html);
    return {
      host: 'playmogo',
      embed_url: embedUrl,
      note: blocked
        ? 'playmogo memblokir dengan Cloudflare (butuh JS) — coba lagi beberapa saat / jaringan lain'
        : 'pass_md5 path tidak ditemukan' + (lastErr ? ` (last: ${lastErr.message})` : ''),
    };
  }
  let body;
  try {
    const res = await fetch('https://playmogo.com' + pass, {
      headers: headers({ Referer: embedUrl, 'X-Requested-With': 'XMLHttpRequest' }),
    });
    body = await res.text();
    if (res.status !== 200 || /just a moment|cf-browser-verification/i.test(body)) throw new Error('blocked');
  } catch {
    body = await getWithCurl('https://playmogo.com' + pass, embedUrl, true);
  }
  let video;
  let data = null;
  try {
    const j = JSON.parse(body);
    if (typeof j === 'string') { data = j; }
    else { data = j; video = j.token || j.url || j.src; }
  } catch {
    data = body;
  }
  const direct = /^https?:\/\//.test(video || '') ? video : (typeof data === 'string' && /^https?:\/\//.test(data) ? data : null);
  const probe = await probeStream(direct);
  return {
    host: data && data.hostname ? `playmogo (${data.hostname})` : 'playmogo (dood)',
    id,
    embed_url: embedUrl,
    strategy: strategies.map(s => s.label),
    direct_url: direct,
    probe,
    raw: typeof data === 'string' ? data : video,
  };
}

function unpackStreamruby(html) {
  const ev = html.indexOf('eval(function');
  if (ev === -1) return null;
  const start = html.indexOf('eval(', ev);
  const end = html.indexOf('</script>', ev);
  const code = html.slice(start, end);
  const pStart = code.indexOf("('", code.indexOf('p}(')) + 2;
  const splitAt = code.indexOf(".split('|'", pStart);
  if (pStart < 2 || splitAt === -1) return null;
  const lastArgStart = code.lastIndexOf(",'", splitAt);
  const p = code.slice(pStart, lastArgStart);
  const k = code.slice(lastArgStart + 2, splitAt).split('|');
  let out = p;
  for (let i = k.length - 1; i >= 1; i--) {
    if (k[i]) {
      const re2 = new RegExp('\\b' + i.toString(36) + '\\b', 'g');
      out = out.split(re2).join(k[i]);
    }
  }
  const m = out.match(/(https?:\/\/[^"']*?master\.m3u8[^"']*)/);
  return m ? m[1].replace(/\\\\/g, '\\') : null;
}

async function resolveStreamruby(embedUrl) {
  const html = await get(embedUrl);
  const m3u8 = unpackStreamruby(html);
  if (!m3u8) return { host: 'streampoi (streamruby)', embed_url: embedUrl, note: 'm3u8 tidak bisa di-unpack' };
  let playlists = null;
  try {
    const res = await fetch(m3u8, { headers: headers({ Referer: 'https://streampoi.com/', Accept: '*/*' }) });
    if (res.ok) {
      const body = await res.text();
      if (body.startsWith('#EXTM3U')) {
        playlists = [];
        const re = /#EXT-X-STREAM-INF:[^\n]*RESOLUTION=(\d+)x(\d+)[^\n]*\n(https?:\/\/[^\s]+)/g;
        let m;
        while ((m = re.exec(body))) playlists.push({ resolution: `${m[1]}x${m[2]}`, url: m[1] === body ? null : m[2] });
        if (!playlists.length) playlists = [{ resolution: 'auto', url: body.trim().split('\n').find(l => l.startsWith('http')) }];
      }
    }
  } catch {}
  return { host: 'streampoi (streamruby)', embed_url: embedUrl, m3u8, playlists };
}

async function resolveStreamUrl(u, id) {
  if (/playmogo\.com\/e\//.test(u)) return resolvePlaymogo(u, id);
  if (/streampoi\.com\/embed-/.test(u)) return resolveStreamruby(u);
  return { embed_url: u, note: 'Host belum didukung, hanya playmogo & streampoi yang bisa di-resolve ke URL langsung.' };
}

async function cmdStream(args) {
  const u = normalizeUrl(args.get('_') || args.get('url') || '');
  if (!u) throw new Error('Gunakan: node nekopoi.js stream <embed-url>');
  return { ...(await resolveStreamUrl(u, (u.match(/\/e\/([a-z0-9]+)/) || [])[1])), scraped_at: new Date().toISOString() };
}

async function cmdEpisode(args) {
  let slug = args.get('_') || args.get('url');
  if (!slug) throw new Error('Gunakan: node nekopoi.js episode <slug-atau-url>');
  const url = /^https?:\/\//.test(slug) ? slug : `${BASE}/${slug}/`;
  const html = await get(url);

  const title = firstMatch(html, /<h1>([\s\S]*?)<\/h1>/);
  const views = firstMatch(html, /dashicons-visibility"><\/span>([\s\S]*?)kali/);
  const date = firstMatch(html, /dashicons-calendar-alt"><\/span>([\s\S]*?)<\/span>/);
  const featured = firstMatch(html, /nk-featured-img"><img[^>]*src="([^"]+)"/);

  const body = firstMatch(html, /<div class="nk-post-body">([\s\S]*?)<\/div>\s*<\/div>/);
  const sinopsis = firstMatch(body || '', /<b>Sinopsis :<\/b>[\s\S]*?<\/p>\s*<p>([\s\S]*?)<\/p>/);
  const genreLine = firstMatch(body || '', /<b>Genre :<\/b> ([\s\S]*?)<\/p>/);
  const sizeLine = firstMatch(body || '', /<b>Size :<\/b>([\s\S]*?)<\/p>/);

  const seriesLink = firstMatch(html, /<a href="([^"]+)" class="nk-player-series">[\s\S]*?<span class="nk-player-series-title">([\s\S]*?)<\/span>/);
  const seriesThumb = firstMatch(html, /nk-player-series-thumb" style="background-image:url\('([^']+)'\)/);

  const servers = [];
  const sRe = /<div id="nk-stream-(\d+)" class="nk-player-frame"><iframe src="([^"]+)"[\s\S]*?<\/iframe><\/div>/g;
  let m;
  while ((m = sRe.exec(html))) {
    servers.push({ server: parseInt(m[1], 10), embed_url: m[2] });
  }

  const downloads = [];
  const dRe = /<div class="nk-download-row">\s*<div class="nk-download-name">([\s\S]*?)<\/div>\s*<div class="nk-download-links">[\s\S]*?<p>([\s\S]*?)<\/p>/g;
  while ((m = dRe.exec(html))) {
    const links = [];
    const lRe = /<a href="([^"]+)">([^<]+)<\/a>/g;
    let lm;
    while ((lm = lRe.exec(m[2]))) links.push({ name: dec(lm[2]).trim(), url: lm[1] });
    downloads.push({ quality: stripTags(m[1]), links });
  }

  const h3Note = firstMatch(html, /<h3[^>]*>([\s\S]*?)<\/h3>/);

  const output = {
    source: url,
    scraped_at: new Date().toISOString(),
    title: title ? stripTags(title) : null,
    views: views ? parseInt(views.replace(/\D/g, ''), 10) : null,
    date: date ? date.trim() : null,
    thumbnail: featured,
    sinopsis: sinopsis ? stripTags(sinopsis) : null,
    genres: genreLine ? dec(genreLine).trim().split(',').map(s => s.trim()) : [],
    size: sizeLine ? stripTags(sizeLine) : null,
    catatan_stream: h3Note ? stripTags(h3Note) : null,
    series: seriesLink ? { title: stripTags(seriesLink[2]), url: seriesLink[1], thumb: seriesThumb, detail: `node nekopoi.js series ${seriesLink[1].replace(`${BASE}/hentai/`, '').replace(/\/$/, '')}` } : null,
    servers_count: servers.length,
    servers,
    downloads,
    resolve_stream: 'node nekopoi.js stream <embed-url>',
  };

  if (args.get('resolve')) {
    const resolved = [];
    for (const s of servers) {
      const r = await resolveStreamUrl(s.embed_url, s.server);
      if (r.direct_url || r.m3u8) resolved.push(r);
    }
    output.resolve_stream = resolved;
  }
  return output;
}

async function cmdSchedule() {
  const html = await get(BASE + '/jadwal-new-hentai/');
  const content = firstMatch(html, /<div class="nk-post-body"[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/);
  const months = [];
  const mRe = /<div class="spoiler-head folded">([\s\S]*?)<\/div>\s*<div class="spoiler-body">([\s\S]*?)<\/div>/g;
  let m;
  while ((m = mRe.exec(html))) {
    const titles = [];
    const tRe = /<a class="title" href="[^"]*"><span[^>]*>([\s\S]*?)<\/span><\/a>\s*<span class="episode"[^>]*>([\s\S]*?)<\/span>/g;
    let tm;
    while ((tm = tRe.exec(m[2]))) titles.push({ title: stripTags(tm[1]), episode: stripTags(tm[2]) });
    months.push({ period: stripTags(m[1]), upcoming: titles });
  }
  return {
    source: BASE + '/jadwal-new-hentai/',
    scraped_at: new Date().toISOString(),
    note: 'Jadwal rilis hentai dari Jepang',
    schedule: months,
  };
}

const COMMANDS = {
  home: { fn: cmdHome, desc: 'Halaman utama: rekomendasi, hentai terbaru, episode, JAV' },
  latest: { fn: cmdLatest, desc: 'Postingan episode terbaru (paginasi)' },
  hentai: { fn: cmdCategory, desc: 'Kategori hentai' },
  '2d': { fn: cmdCategory, desc: 'Kategori 2D Animation' },
  '3d': { fn: cmdCategory, desc: 'Kategori 3D Hentai' },
  jav: { fn: cmdCategory, desc: 'Kategori JAV' },
  javcosplay: { fn: cmdCategory, desc: 'Kategori JAV Cosplay' },
  search: { fn: cmdSearch, desc: 'Cari: node nekopoi.js search <keyword>' },
  genre: { fn: cmdGenre, desc: 'Browse genre: node nekopoi.js genre <slug> [page]' },
  genres: { fn: cmdGenres, desc: 'List semua genre' },
  list: { fn: cmdList, desc: 'List A-Z lengkap: node nekopoi.js list hentai|jav' },
  series: { fn: cmdSeries, desc: 'Detail seri + episode: node nekopoi.js series <slug>' },
  episode: { fn: cmdEpisode, desc: 'Detail episode + stream + download: node nekopoi.js episode <slug-atau-url>' },
  stream: { fn: cmdStream, desc: 'Resolve embed stream ke URL langsung: node nekopoi.js stream <embed-url>' },
  schedule: { fn: cmdSchedule, desc: 'Jadwal new hentai' },
};

function parseArgs(argv) {
  const args = new Map();
  const positional = [];
  for (const a of argv) {
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) args.set(a.slice(2, eq), a.slice(eq + 1));
      else args.set(a.slice(2), 'true');
    } else {
      positional.push(a);
    }
  }
  if (positional.length > 1) args.set('_', positional[1]);
  const p1 = positional[1];
  const p2 = positional[2];
  if (p1 && /^\d+$/.test(p1)) {
    args.set('page', args.get('page') || p1);
    if (p2) args.set('query', args.get('query') || args.get('search') || p2);
  } else {
    args.set('query', args.get('query') || args.get('search') || p1);
    if (p2 && /^\d+$/.test(p2)) args.set('page', args.get('page') || p2);
  }
  return args;
}

function usage() {
  return [
    'NekoPoi scraper (Node.js, tanpa playwright/puppeteer)',
    '',
    'Usage: node nekopoi.js <command> [args] [--flag=value]',
    '',
    'Perintah:',
    ...Object.entries(COMMANDS).map(([n, { desc }]) => `  ${n.padEnd(14)} ${desc}`),
    '',
    'Contoh:',
    '  node nekopoi.js home',
    '  node nekopoi.js latest 2',
    '  node nekopoi.js 3d 1',
    '  node nekopoi.js jav 1',
    '  node nekopoi.js search milk',
    '  node nekopoi.js genre ahegao 2',
    '  node nekopoi.js list hentai',
    '  node nekopoi.js series tsuma-netori-rei',
    '  node nekopoi.js episode https://nekopoi.care/tsuma-netori-rei-episode-1-subtitle-indonesia/',
    '  node nekopoi.js stream https://playmogo.com/e/uml2smk44cx7',
    '  node nekopoi.js schedule',
  ].join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = (args.get('command') || process.argv[2] || 'help').toLowerCase();
  args.set('command', command);
  if (command === 'help' || command === '-h' || command === '--help') {
    console.log(usage());
    return;
  }
  const cmd = COMMANDS[command];
  if (!cmd) {
    console.error(`Perintah tidak dikenal: ${command}\n`);
    console.error(usage());
    process.exit(1);
  }
  try {
    const result = await cmd.fn(args);
    console.log(JSON.stringify(result, null, 2));
  } catch (e) {
    console.error(`Error: ${e.message}`);
    process.exit(1);
  }
}

module.exports = {
  BASE,
  CATEGORIES,
  cmdHome,
  cmdLatest,
  cmdCategory,
  cmdSearch,
  cmdGenre,
  cmdGenres,
  cmdList,
  cmdSeries,
  cmdEpisode,
  cmdStream,
  cmdSchedule,
  resolveStreamUrl,
  COMMANDS,
  parseArgs,
};
