const request = (...args) => {
  if (typeof globalThis.fetch !== 'function') throw new Error('Fetch API membutuhkan Node.js 18 atau lebih baru.');
  return globalThis.fetch(...args);
};

function getLurkApiKey() {
  return String(globalThis.lurkApiKey || globalThis.xeryuuApiKeys?.lurkApiKey || '').trim();
}

const LURK_PROVIDER = Object.freeze({
  name: 'LurkAPI',
  requiresApiKey: true,
  buildUrl(query, cursor = '') {
    const url = new URL('https://api.lurkapi.com/v1/tiktok/search/keyword');
    url.searchParams.set('query', query);
    if (cursor) url.searchParams.set('cursor', String(cursor));
    return url.toString();
  },
  getHeaders: () => ({ 'x-api-key': getLurkApiKey() }),
  getCandidates: body => Array.isArray(body?.videos) ? body.videos : [],
  getNextCursor: body => body?.has_more === true && body?.cursor != null ? String(body.cursor) : '',
  isSuccess: body => body?.success === true
});

const PROVIDERS = Object.freeze([LURK_PROVIDER]);

const FYP_QUERIES = Object.freeze([
  'viral indonesia', 'fyp indonesia', 'komedi indonesia', 'musik viral',
  'gaming indonesia', 'anime edit', 'fakta unik', 'meme indonesia',
  'dance trend', 'food indonesia', 'football edit', 'technology'
]);
let fypCursor = 0;

class TikTokProviderUnavailableError extends Error {
  constructor(attempts = []) {
    const summary = attempts.map(item => `${item.provider}: ${item.reason}`).join('; ');
    super(summary
      ? `Provider TikTok tidak dapat digunakan (${summary}). Periksa konfigurasi lalu jalankan .ttscrollcheck.`
      : 'Provider TikTok tidak tersedia. Jalankan .ttscrollcheck untuk pemeriksaan.');
    this.name = 'TikTokProviderUnavailableError';
    this.statusCode = 503;
    this.attempts = attempts;
  }
}

function cleanText(value, max = 180) {
  if (typeof value === 'object' && value !== null) return '';
  return String(value ?? '').replace(/[\r\n\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function validTikTokUrl(value) {
  try {
    const url = new URL(String(value || ''));
    const host = url.hostname.toLowerCase();
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    if (host !== 'tiktok.com' && !host.endsWith('.tiktok.com')) return '';
    return url.href;
  } catch {
    return '';
  }
}

function validMediaUrl(value) {
  try {
    const url = new URL(String(value || ''));
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase();
    if ((host === 'tiktok.com' || host.endsWith('.tiktok.com')) && url.pathname.startsWith('/aweme/v1/play/')) {
      return url.href;
    }
    const allowed = [
      'tiktokcdn.com', 'tiktokcdn-us.com', 'tiktokcdn-eu.com', 'tiktokv.com',
      'byteoversea.net', 'byteoversea.com', 'ibytedtos.com', 'muscdn.com'
    ];
    if (!allowed.some(domain => host === domain || host.endsWith(`.${domain}`))) return '';
    return url.href;
  } catch {
    return '';
  }
}

function extractPostId(url) {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/\/(?:video|photo)\/(\d{8,25})(?:\/|$)/i);
    return match?.[1] || '';
  } catch {
    return '';
  }
}

function normalizeImageUrl(image) {
  if (typeof image === 'string') return validMediaUrl(image);
  if (!image || typeof image !== 'object') return '';
  const candidates = [image.url, image.urlList?.[0], image.url_list?.[0], image.imageURL, image.originUrl];
  for (const candidate of candidates) {
    const valid = validMediaUrl(candidate);
    if (valid) return valid;
  }
  return '';
}

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null;
  const video = item.video && typeof item.video === 'object' ? item.video : {};
  const candidateUrls = [item.url, item.link, item.share_url, item.shareUrl, item.tiktok_url, item.web_url, item.originUrl];
  let url = '';
  for (const candidate of candidateUrls) {
    url = validTikTokUrl(candidate);
    if (url) break;
  }

  const authorData = item.author && typeof item.author === 'object' ? item.author : {};
  const author = cleanText(authorData.nickname || authorData.uniqueId || authorData.unique_id || authorData.name || item.author_name || item.author, 80) || 'TikTok creator';
  const username = cleanText(authorData.uniqueId || authorData.unique_id || authorData.username || item.unique_id || item.username, 60).replace(/^@/, '');
  const rawId = item.id || item.aweme_id || item.video_id || item.videoId || item.item_id || '';
  const idFromRaw = String(rawId).match(/^\d{8,25}$/)?.[0] || '';
  const videoId = extractPostId(url) || idFromRaw;
  if (!url && videoId) {
    const path = username ? `/@${encodeURIComponent(username)}/video/${videoId}` : `/video/${videoId}`;
    url = `https://www.tiktok.com${path}`;
  }

  const directMedia = item.play || item.playUrl || item.play_url || item.video_url || item.download_url || item.downloadUrl
    || video.playUrl || video.play_url || video.play_addr?.url_list?.[0] || '';
  const mediaUrl = validMediaUrl(directMedia) || validMediaUrl(item.mediaUrl) || validMediaUrl(item.url);
  const rawImages = Array.isArray(item.images) ? item.images : (Array.isArray(item.image_urls) ? item.image_urls : []);
  const images = rawImages.map(normalizeImageUrl).filter(Boolean).slice(0, 35);
  const explicitType = String(item.type || item.media_type || item.post_type || '').toLowerCase();
  const type = /photo|image|slide/.test(explicitType) || rawImages.length || /\/photo\//i.test(url) ? 'photo' : 'video';
  if (!url && !mediaUrl) return null;

  const stats = item.stats && typeof item.stats === 'object' ? item.stats : {};
  const cover = validMediaUrl(video.cover || video.dynamicCover || item.origin_cover || item.originCover || item.cover || item.thumbnail || item.dynamic_cover);
  return {
    id: videoId || url || mediaUrl,
    videoId,
    type,
    url,
    mediaUrl,
    images,
    title: cleanText(item.title || item.desc || item.description || item.share_info?.share_title || 'TikTok post', 220) || 'TikTok post',
    cover,
    author,
    isAd: Boolean(item.isAd || item.is_ad),
    stats: {
      plays: Number(stats.plays || stats.play_count || stats.playCount || item.play_count || 0) || 0,
      likes: Number(stats.likes || stats.digg_count || stats.diggCount || item.digg_count || 0) || 0,
      comments: Number(stats.comments || stats.comment_count || stats.commentCount || item.comment_count || 0) || 0,
      shares: Number(stats.shares || stats.share_count || stats.shareCount || item.share_count || 0) || 0
    }
  };
}

async function requestJson(url, timeoutMs = 15000, fetchImpl = request, extraHeaders = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        'user-agent': 'Mozilla/5.0 Xeryuu-MD/18.0',
        accept: 'application/json',
        ...extraHeaders
      },
      signal: controller.signal
    });
    const text = typeof response.text === 'function' ? await response.text() : '';
    let data = null;
    try { data = text ? JSON.parse(text) : await response.json(); } catch {
      throw new Error(`Respons bukan JSON (HTTP ${response.status || 'unknown'}).`);
    }
    if (!response.ok) {
      const message = cleanText(data?.message || data?.error || data?.detail || `HTTP ${response.status}`, 140);
      throw new Error(`HTTP ${response.status}: ${message || 'permintaan ditolak'}`);
    }
    if (!data || typeof data !== 'object') throw new Error('Respons provider bukan objek JSON.');
    return data;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('request timeout');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function nextFypQuery() {
  const query = FYP_QUERIES[fypCursor % FYP_QUERIES.length];
  fypCursor = (fypCursor + 1) % FYP_QUERIES.length;
  return query;
}

function withPageMeta(results, { provider, nextCursor = '', hasMore = false } = {}) {
  Object.defineProperties(results, {
    provider: { value: provider || '', enumerable: false, configurable: true },
    nextCursor: { value: nextCursor || '', enumerable: false, configurable: true },
    hasMore: { value: Boolean(hasMore), enumerable: false, configurable: true }
  });
  return results;
}

async function searchTikTok(query, { limit = 20, cursor = '', fetchImpl = request, providers = PROVIDERS } = {}) {
  const q = cleanText(query, 100);
  if (q.length < 2) throw new Error('Keyword TikTok minimal 2 karakter.');
  const attempts = [];
  const maxResults = Math.max(1, Math.min(Number(limit) || 20, 20));

  for (const provider of providers) {
    try {
      if (provider.requiresApiKey && !getLurkApiKey()) {
        throw new Error('API key LurkAPI belum diisi di settings.js (xeryuuSettingsApiKeys.lurkApiKey).');
      }
      const url = provider.buildUrl(q, cursor);
      const headers = typeof provider.getHeaders === 'function' ? provider.getHeaders() : {};
      const body = await requestJson(url, 15000, fetchImpl, headers);
      if (typeof provider.isSuccess === 'function' && !provider.isSuccess(body)) {
        throw new Error(cleanText(body?.error || body?.message || body?.code || 'provider menolak permintaan', 140));
      }
      if (body?.status === false || body?.success === false) {
        throw new Error(cleanText(body.message || body.error || 'provider menolak permintaan', 140));
      }
      const candidates = provider.getCandidates(body);
      const results = candidates.map(normalizeItem).filter(Boolean).slice(0, maxResults);
      if (!results.length) throw new Error('Tidak ada video publik yang cocok untuk keyword ini.');
      return withPageMeta(results, {
        provider: provider.name,
        nextCursor: typeof provider.getNextCursor === 'function' ? provider.getNextCursor(body) : '',
        hasMore: body?.has_more === true
      });
    } catch (error) {
      attempts.push({ provider: provider.name, reason: cleanText(error?.message || error, 160) });
      if (provider.requiresApiKey || provider.name === 'LurkAPI') break;
    }
  }
  throw new TikTokProviderUnavailableError(attempts);
}

async function fetchTikTokFeed({ mode = 'search', query = '', cursor = '', limit = 20, fetchImpl = request, providers = PROVIDERS } = {}) {
  const normalizedMode = mode === 'fyp' ? 'fyp' : 'search';
  const suppliedQuery = cleanText(query, 100);
  const queryUsed = normalizedMode === 'fyp' ? (suppliedQuery || nextFypQuery()) : suppliedQuery;
  if (queryUsed.length < 2) throw new Error('Masukkan keyword minimal 2 karakter.');
  const results = await searchTikTok(queryUsed, { limit, cursor, fetchImpl, providers });
  if (!results.length) throw new TikTokProviderUnavailableError();
  return {
    mode: normalizedMode,
    query: queryUsed,
    results,
    nextCursor: results.nextCursor || '',
    hasMore: Boolean(results.hasMore),
    provider: results.provider || ''
  };
}

async function testTikTokProvider({ fetchImpl = request, query = 'anime' } = {}) {
  const started = Date.now();
  const results = await searchTikTok(query, { limit: 3, fetchImpl, providers: [LURK_PROVIDER] });
  return {
    provider: 'LurkAPI',
    latencyMs: Date.now() - started,
    resultCount: results.length,
    hasMore: Boolean(results.hasMore),
    nextCursorAvailable: Boolean(results.nextCursor)
  };
}

export {
  PROVIDERS,
  LURK_PROVIDER,
  FYP_QUERIES,
  TikTokProviderUnavailableError,
  getLurkApiKey,
  cleanText,
  validTikTokUrl,
  validMediaUrl,
  extractPostId,
  normalizeItem,
  requestJson,
  searchTikTok,
  fetchTikTokFeed,
  testTikTokProvider,
  nextFypQuery
};
export default { searchTikTok, fetchTikTokFeed, normalizeItem, testTikTokProvider };
