export const MIN_OFFICIAL_SOURCES = 5;
const MATCH_THRESHOLD = 0.5;
const REQUEST_TIMEOUT_MS = 12000;
const MAX_ARTICLES_TO_READ = 12;

export const OFFICIAL_DOMAINS = [
  'antaranews.com', 'kompas.com', 'detik.com', 'cnnindonesia.com', 'tempo.co', 'liputan6.com',
  'cnbcindonesia.com', 'republika.co.id', 'mediaindonesia.com', 'bisnis.com', 'katadata.co.id',
  'merdeka.com', 'okezone.com', 'jawapos.com', 'tvonenews.com', 'metrotvnews.com', 'rri.co.id',
  'tribunnews.com', 'suara.com', 'kumparan.com', 'idntimes.com', 'sindonews.com', 'beritasatu.com',
  'bbc.com', 'reuters.com', 'apnews.com', 'aljazeera.com', 'dw.com', 'voaindonesia.com',
  'cnn.com', 'theguardian.com', 'nytimes.com'
];

export const FACT_CHECK_DOMAINS = ['turnbackhoax.id', 'cekfakta.com', 'cekfakta.tempo.co', 'komdigi.go.id', 'kominfo.go.id'];

const REFUTATION_PATTERN = /\b(hoaks?|hoax|disinformasi|misinformasi|klarifikasi|bantah|dibantah|menyesatkan|palsu|cek fakta|fakta atau)\b/i;

const STOPWORDS = new Set((
  'yang dan di ke dari ini itu untuk dengan pada adalah akan atau juga sudah telah dalam oleh karena ' +
  'saat para bisa tidak ada lebih seperti kata menurut kini baru ketika sebuah serta agar hingga bahwa ' +
  'the and for with that this from have has was were will are not but they their about into than then'
).split(' '));

export function getDomain(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

function domainMatches(domain, list) {
  return list.some(entry => domain === entry || domain.endsWith(`.${entry}`));
}

export function isOfficialDomain(domain) {
  return domainMatches(domain, OFFICIAL_DOMAINS) || domainMatches(domain, FACT_CHECK_DOMAINS) || /\.go\.id$/.test(domain);
}

export function extractUrls(text) {
  return [...String(text || '').matchAll(/https?:\/\/[^\s<>"')]+/gi)].map(match => match[0].replace(/[.,;!?]+$/, ''));
}

export function extractKeywords(text, limit = 12) {
  const counts = new Map();
  for (const word of String(text || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)) {
    if (word.length < 4 || STOPWORDS.has(word) || /^\d+$/.test(word)) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([word]) => word);
}

export function scoreArticle(keywords, articleText) {
  if (!keywords.length) return 0;
  const haystack = String(articleText || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ');
  const found = keywords.filter(word => haystack.includes(word)).length;
  return found / keywords.length;
}

export function decideVerdict(matches) {
  const officialDomains = new Set(matches.map(match => match.domain));
  const refuting = matches.filter(match => match.refutes);
  if (refuting.length) {
    return { status: 'hoax', reason: 'dibantah', domains: officialDomains.size, refuting };
  }
  if (officialDomains.size >= MIN_OFFICIAL_SOURCES) {
    return { status: 'verified', reason: 'diberitakan', domains: officialDomains.size, refuting: [] };
  }
  return { status: 'hoax', reason: 'sumber kurang', domains: officialDomains.size, refuting: [] };
}

async function fetchText(fetchImpl, url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; XeryuuBot/18)', 'accept-language': 'id,en;q=0.8', ...headers }
    });
    if (!response.ok) return '';
    return await response.text();
  } catch {
    return '';
  } finally {
    clearTimeout(timer);
  }
}

function decodeEntities(text) {
  return String(text || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function stripTags(html) {
  return decodeEntities(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseGoogleNewsRss(xml) {
  const items = [];
  for (const block of String(xml || '').match(/<item>[\s\S]*?<\/item>/g) || []) {
    const title = stripTags((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1]);
    const link = decodeEntities((block.match(/<link>([\s\S]*?)<\/link>/) || [])[1]).trim();
    const sourceUrl = decodeEntities((block.match(/<source[^>]*url="([^"]+)"/) || [])[1]);
    const domain = getDomain(sourceUrl);
    if (title && domain) items.push({ title, url: link, domain, snippet: title, bodyReadable: false });
  }
  return items;
}

export function parseDuckDuckGoHtml(html) {
  const results = [];
  const pattern = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:class="result__snippet"[^>]*>([\s\S]*?)<\/a>)?/g;
  for (const match of String(html || '').matchAll(pattern)) {
    let href = decodeEntities(match[1]);
    const redirected = href.match(/[?&]uddg=([^&]+)/);
    if (redirected) href = decodeURIComponent(redirected[1]);
    if (href.startsWith('//')) href = `https:${href}`;
    const domain = getDomain(href);
    if (!domain) continue;
    results.push({ title: stripTags(match[2]), url: href, domain, snippet: stripTags(match[3] || ''), bodyReadable: true });
  }
  return results;
}

export async function readLinkedPage(url, fetchImpl = fetch) {
  const html = await fetchText(fetchImpl, url);
  if (!html) return { title: '', description: '', text: '' };
  const meta = name => decodeEntities((html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i')) || [])[1] || '');
  const title = meta('og:title') || stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const description = meta('og:description') || meta('description');
  return { title, description, text: stripTags(html).slice(0, 3000) };
}

export async function searchOfficialCoverage(claim, fetchImpl = fetch) {
  const keywords = extractKeywords(claim);
  const queries = [...new Set([keywords.slice(0, 8).join(' '), claim.split(/\s+/).slice(0, 12).join(' ')].filter(query => query.length > 5))];
  const candidates = [];
  for (const query of queries) {
    const encoded = encodeURIComponent(query);
    const [rss, duck] = await Promise.all([
      fetchText(fetchImpl, `https://news.google.com/rss/search?q=${encoded}&hl=id&gl=ID&ceid=ID:id`),
      fetchText(fetchImpl, `https://html.duckduckgo.com/html/?q=${encoded}`)
    ]);
    candidates.push(...parseGoogleNewsRss(rss), ...parseDuckDuckGoHtml(duck));
  }
  const unique = new Map();
  for (const candidate of candidates) {
    if (!isOfficialDomain(candidate.domain)) continue;
    const key = candidate.url || `${candidate.domain}:${candidate.title}`;
    if (!unique.has(key)) unique.set(key, candidate);
  }

  const matches = [];
  let readCount = 0;
  for (const candidate of unique.values()) {
    let text = `${candidate.title} ${candidate.snippet}`;
    if (candidate.bodyReadable && readCount < MAX_ARTICLES_TO_READ) {
      readCount += 1;
      const page = await readLinkedPage(candidate.url, fetchImpl);
      text += ` ${page.title} ${page.description} ${page.text}`;
    }
    const score = scoreArticle(keywords, text);
    if (score >= MATCH_THRESHOLD) {
      matches.push({
        domain: candidate.domain,
        title: candidate.title,
        url: candidate.url,
        score,
        refutes: REFUTATION_PATTERN.test(candidate.title)
      });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  const onePerDomain = [...new Map(matches.map(match => [match.domain, match])).values()];
  const refuting = matches.filter(match => match.refutes);
  const shown = [...new Map([...refuting, ...onePerDomain].map(match => [match.url + match.domain, match])).values()];
  return { keywords, scanned: unique.size, matches: shown };
}

export function formatReport({ claim, verdict, matches, scanned }) {
  const header = verdict.status === 'verified'
    ? '✅ *BERITA TERVERIFIKASI*'
    : verdict.reason === 'dibantah' ? '🚫 *HOAX* (dibantah sumber resmi)' : '🚫 *HOAX / TIDAK TERVERIFIKASI*';
  const lines = [
    '╭──「 🔎 *CEK HOAX* 」',
    `│ ${header}`,
    `│ Sumber resmi cocok: *${verdict.domains}/${MIN_OFFICIAL_SOURCES}* (artikel diperiksa: ${scanned})`,
    '│',
    `│ 📝 Klaim: ${claim.length > 160 ? `${claim.slice(0, 157)}...` : claim}`
  ];
  if (matches.length) {
    lines.push('│', '│ 📰 *Sumber:*');
    matches.slice(0, 8).forEach((match, index) => {
      lines.push(`│ ${index + 1}. ${match.domain}${match.refutes ? ' ⚠️ bantahan' : ''}`, `│    ${match.title.slice(0, 90)}`);
    });
  }
  lines.push('│');
  if (verdict.status === 'hoax' && verdict.reason === 'sumber kurang') {
    lines.push(`│ Berita ini ditemukan di kurang dari ${MIN_OFFICIAL_SOURCES} sumber resmi, sehingga dinyatakan hoax menurut aturan bot.`);
  }
  lines.push('╰─ Hasil otomatis; berita yang sangat baru bisa belum terindeks. Cek ulang ke media resmi.');
  return lines.join('\n');
}

export async function verifyClaim(claim, fetchImpl = fetch) {
  const result = await searchOfficialCoverage(claim, fetchImpl);
  const verdict = decideVerdict(result.matches);
  return { ...result, verdict, report: formatReport({ claim, verdict, matches: result.matches, scanned: result.scanned }) };
}
