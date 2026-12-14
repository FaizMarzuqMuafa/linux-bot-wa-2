import { fetchTikTokFeed, cleanText } from './tiktokScroll/provider.js';
import { buildRichTikTokPage } from './tiktokScroll/richPage.js';

function publicApiBase() {
  const raw = String(
    process.env.RICH_API_PUBLIC_URL || globalThis.richApiConfig?.publicUrl || globalThis.richApiUrl || ''
  ).trim();
  if (!raw) return '';
  try {
    const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.hash = '';
    url.search = '';
    return url.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

async function checkPublicApi(base, timeoutMs = 4500) {
  if (!base) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${base}/api/rich/health`, {
      headers: { accept: 'application/json' },
      signal: controller.signal
    });
    const data = await response.json().catch(() => ({}));
    return response.ok && data?.ok === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function startRichTikTokScroll(env, query = '') {
  const normalizedQuery = cleanText(query, 100);
  const mode = normalizedQuery ? 'search' : 'fyp';
  let feed;
  let initialError = '';
  try {
    feed = await fetchTikTokFeed({ mode, query: normalizedQuery, limit: 20 });
  } catch (error) {
    initialError = String(error?.message || error).replace(/[\r\n]+/g, ' ').slice(0, 220);
    feed = { mode, query: normalizedQuery, results: [] };
  }
  const base = publicApiBase();
  const apiOnline = base ? await checkPublicApi(base) : false;
  const html = buildRichTikTokPage({
    mode: feed.mode,
    query: feed.query,
    results: feed.results,
    nextCursor: feed.nextCursor,
    apiBase: apiOnline ? base : '',
    initialError
  });

  const title = mode === 'fyp'
    ? 'Xeryuu TikTok Scroll · FYP'
    : `Xeryuu TikTok Scroll · ${normalizedQuery}`;
  const trustedSources = ['www.tiktok.com', 'tiktok.com'];
  if (apiOnline) {
    try { trustedSources.push(new URL(base).hostname); } catch {}
  }
  const richHtml = await import('./richhtml.js');
  await richHtml.default.sendRichHtmlDocument(env.conn, env.m.chat, {
    html,
    title,
    cooldownKey: 'tiktok-scroll-rich-v18',
    cooldownMs: 5000,
    withVerification: false,
    trustedSources
  });

  if (!apiOnline || initialError) {
    const details = initialError ? ` Provider awal: ${initialError}.` : '';
    const note = !apiOnline
      ? 'Rich HTML tetap dibuka, tetapi API publik belum tersambung. Isi global.richApiConfig.publicUrl di settings.js dan pastikan port Rich API dapat diakses dari internet.'
      : 'Rich HTML berhasil dibuka, tetapi provider belum mengirim hasil awal. Coba Refresh/Pencarian lagi.';
    await env.replyV1(`ℹ️ ${note}${details}\nCadangan chat tetap tersedia: ${env.prefix || '.'}tiktokscroll`);
  }
  return true;
}

export { publicApiBase, checkPublicApi, buildRichTikTokPage, startRichTikTokScroll };
export default { startRichTikTokScroll, buildRichTikTokPage };

const registry = globalThis.__XERYUU_RICH_TIKTOK_SCROLL_V18__ || (globalThis.__XERYUU_RICH_TIKTOK_SCROLL_V18__ = {});
registry.start = startRichTikTokScroll;
