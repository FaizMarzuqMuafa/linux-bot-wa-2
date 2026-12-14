import { searchTikTok as searchTikTokProvider, testTikTokProvider } from './provider.js';

const ROOT_KEY = '__XERYUU_TIKTOK_SCROLL_V1__';
const FYP_QUERIES = Object.freeze([
  'viral indonesia', 'fyp indonesia', 'komedi indonesia', 'musik viral',
  'gaming indonesia', 'anime edit', 'fakta unik', 'meme indonesia',
  'dance trend', 'food indonesia', 'football edit', 'technology'
]);
const SESSION_TTL = 30 * 60 * 1000;
const MIN_ACTION_GAP = 1800;

const state = globalThis[ROOT_KEY] || (globalThis[ROOT_KEY] = {
  sessions: new Map(),
  lastAction: new Map(),
  fypCursor: 0
});

function sessionKey(sender, chat) { return `${String(chat || '')}:${String(sender || '')}`; }
function cleanText(value, max = 180) {
  return String(value || '').replace(/[\r\n\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function normalizeResult(item) {
  if (!item || typeof item !== 'object' || item.type === 'photo') return null;
  const link = String(item.url || '').trim();
  const mediaUrl = String(item.mediaUrl || '').trim();
  if (!/^https:\/\//i.test(link) && !/^https:\/\//i.test(mediaUrl)) return null;
  return {
    id: String(item.id || item.videoId || link || mediaUrl),
    link,
    mediaUrl,
    title: cleanText(item.title || 'TikTok video'),
    cover: String(item.cover || '').trim(),
    author: cleanText(item.author || 'TikTok creator', 80),
    stats: item.stats || {}
  };
}

async function searchTikTok(axios, query, fetchImpl, cursor = '') {
  const options = { limit: 20, cursor };
  if (typeof fetchImpl === 'function') options.fetchImpl = fetchImpl;
  const page = await searchTikTokProvider(query, options);
  const results = page.map(normalizeResult).filter(Boolean);
  Object.defineProperties(results, {
    nextCursor: { value: page.nextCursor || '', enumerable: false },
    hasMore: { value: Boolean(page.hasMore), enumerable: false },
    provider: { value: page.provider || 'LurkAPI', enumerable: false }
  });
  return results;
}

async function fetchFeed(axios, session, { fetchImpl } = {}) {
  const query = session.mode === 'search'
    ? session.query
    : (session.seed || (session.seed = FYP_QUERIES[state.fypCursor++ % FYP_QUERIES.length]));
  return searchTikTok(axios, query, fetchImpl, session.cursor || '');
}

function getSession(sender, chat) {
  const key = sessionKey(sender, chat);
  const session = state.sessions.get(key);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) { state.sessions.delete(key); return null; }
  return session;
}

async function createSession({ axios, sender, chat, query = '', fetchImpl }) {
  const mode = cleanText(query, 100) ? 'search' : 'fyp';
  const session = {
    mode,
    query: mode === 'search' ? cleanText(query, 100) : '',
    seed: '',
    items: [],
    index: -1,
    seen: new Set(),
    cursor: '',
    hasMore: false,
    expiresAt: Date.now() + SESSION_TTL,
    busy: false
  };
  const results = await fetchFeed(axios, session, { fetchImpl });
  session.cursor = results.nextCursor || '';
  session.hasMore = Boolean(results.hasMore);
  for (const item of results) {
    if (session.seen.has(item.id)) continue;
    session.seen.add(item.id);
    session.items.push(item);
  }
  if (!session.items.length) throw new Error('Belum ada video yang tersedia dari provider. Coba keyword lain atau refresh beberapa saat lagi.');
  session.index = 0;
  state.sessions.set(sessionKey(sender, chat), session);
  return session;
}

async function appendResults(axios, session, refresh = false, fetchImpl) {
  if (refresh) {
    session.cursor = '';
    if (session.mode === 'fyp') {
      session.seed = FYP_QUERIES[state.fypCursor++ % FYP_QUERIES.length];
    }
  }
  let results = await fetchFeed(axios, session, { fetchImpl });
  let added = 0;
  const collect = page => {
    let count = 0;
    for (const item of page) {
      if (session.seen.has(item.id)) continue;
      session.seen.add(item.id);
      session.items.push(item);
      count++;
    }
    return count;
  };
  added += collect(results);
  session.cursor = results.nextCursor || '';
  session.hasMore = Boolean(results.hasMore);

  if (!added && !session.cursor && session.mode === 'fyp' && !refresh) {
    session.seed = FYP_QUERIES[state.fypCursor++ % FYP_QUERIES.length];
    results = await fetchFeed(axios, session, { fetchImpl });
    added += collect(results);
    session.cursor = results.nextCursor || '';
    session.hasMore = Boolean(results.hasMore);
  }
  session.expiresAt = Date.now() + SESSION_TTL;
  return added;
}

async function showCurrent(env, session) {
  const item = session.items[session.index];
  if (!item) throw new Error('Video tidak ditemukan dalam sesi.');
  let media = null;
  let videoUrl = item.mediaUrl || '';
  if (item.link && typeof env.tiktok2 === 'function') {
    try { media = await env.tiktok2(item.link); } catch (error) {
      if (!videoUrl) throw error;
    }
  }
  if (media?.error && !videoUrl) throw new Error(media.message || 'Gagal mengambil media video dari TikTok.');
  if (Array.isArray(media?.images) && media.images.length) throw new Error('Hasil ini berupa postingan foto, bukan video. Gunakan .ttfoto untuk postingan foto.');
  videoUrl = media?.no_watermark_hd || media?.no_watermark || media?.watermark || videoUrl;
  if (!/^https:\/\//i.test(String(videoUrl || ''))) throw new Error('Provider tidak memberikan URL video HTTPS yang valid.');
  const title = cleanText(media?.title || item.title || 'TikTok video', 180);
  const caption = `🎬 *TIKTOK SCROLL · XERYUU*\n\n${title}\n👤 ${item.author}\n📍 ${session.mode === 'fyp' ? `Discovery: ${session.seed}` : `Pencarian: ${session.query}`}\n\nVideo ${session.index + 1} · Sesi aktif 30 menit`;
  await env.conn.sendMessage(env.m.chat, { video: { url: videoUrl }, mimetype: 'video/mp4', caption }, { quoted: env.m });
  const controls = [
    { title: '⬅️ Sebelumnya', id: `${env.prefix}ttscrollprev` },
    { title: '➡️ Berikutnya', id: `${env.prefix}ttscrollnext` },
    { title: '🔄 Refresh FYP', id: `${env.prefix}ttscrollrefresh` },
    { title: '✖️ Tutup', id: `${env.prefix}ttscrollclose` }
  ];
  const fallback = `TikTok Scroll · ${session.index + 1}\n${title}\nPerintah: ${env.prefix}ttscrollprev | ${env.prefix}ttscrollnext | ${env.prefix}ttscrollrefresh | ${env.prefix}ttscrollclose`;
  if (typeof env.sendWaQuickReplyMenu === 'function') {
    await env.sendWaQuickReplyMenu({
      text: `📱 *TIKTOK SCROLL*\nMode: ${session.mode === 'fyp' ? 'FYP Discovery' : `Pencarian: ${session.query}`}\nVideo: ${session.index + 1}\n\nGunakan tombol untuk berpindah video.`,
      footer: 'Xeryuu-MD V18 × Sendrich',
      buttons: controls,
      fallbackText: fallback,
      useDefaultImage: false
    });
  } else {
    await env.replyV1(fallback);
  }
  return item;
}

async function runAction(env, action) {
  const sender = env.m.sender;
  const chat = env.m.chat;
  const key = sessionKey(sender, chat);
  const now = Date.now();
  const last = state.lastAction.get(key) || 0;
  if (now - last < MIN_ACTION_GAP) {
    await env.replyV1('⏳ Tunggu sebentar sebelum berpindah video lagi.');
    return true;
  }
  state.lastAction.set(key, now);
  const session = getSession(sender, chat);
  if (!session) {
    await env.replyV1(`ℹ️ Sesi TikTok sudah berakhir. Mulai lagi dengan ${env.prefix}tiktokscroll.`);
    return true;
  }
  if (session.busy) {
    await env.replyV1('⏳ Permintaan sebelumnya masih diproses.');
    return true;
  }
  session.busy = true;
  try {
    if (action === 'close') {
      state.sessions.delete(key);
      await env.replyV1('✅ Sesi TikTok Scroll ditutup.');
      return true;
    }
    if (action === 'refresh') {
      session.items = [];
      session.seen = new Set();
      session.index = -1;
      session.cursor = '';
      const added = await appendResults(env.axios, session, true, env.fetchImpl);
      if (!added || !session.items.length) throw new Error('Provider belum memberikan video baru.');
      session.index = 0;
    } else if (action === 'next') {
      if (session.index + 1 >= session.items.length) {
        const added = await appendResults(env.axios, session, false, env.fetchImpl);
        if (!added) throw new Error('Belum ada video berikutnya. Coba refresh FYP atau cari keyword lain.');
      }
      session.index++;
    } else if (action === 'prev') {
      if (session.index <= 0) {
        await env.replyV1('ℹ️ Ini video pertama dalam sesi.');
        return true;
      }
      session.index--;
    }
    session.expiresAt = Date.now() + SESSION_TTL;
    await showCurrent(env, session);
  } catch (error) {
    await env.replyV1(`❌ TikTok Scroll: ${cleanText(error?.message || error, 220)}`);
  } finally {
    session.busy = false;
  }
  return true;
}

const api = {
  async start(env, query = '') {
    const key = sessionKey(env.m.sender, env.m.chat);
    try {
      const session = await createSession({ axios: env.axios, sender: env.m.sender, chat: env.m.chat, query, fetchImpl: env.fetchImpl });
      await showCurrent(env, session);
    } catch (error) {
      state.sessions.delete(key);
      await env.replyV1(`❌ Tidak dapat membuka TikTok Scroll: ${cleanText(error?.message || error, 220)}`);
    }
    return true;
  },
  next: env => runAction(env, 'next'),
  prev: env => runAction(env, 'prev'),
  refresh: env => runAction(env, 'refresh'),
  close: env => runAction(env, 'close'),
  search: async (env, query = '') => {
    if (!cleanText(query, 100)) {
      await env.replyV1(`🔎 Contoh pencarian: ${env.prefix}ttscrollsearch anime`);
      return true;
    }
    return api.start(env, query);
  },
  checkProvider: async env => {
    try {
      const result = await testTikTokProvider({ fetchImpl: env.fetchImpl });
      await env.replyV1(`✅ *TIKTOK PROVIDER ONLINE*\nProvider: ${result.provider}\nHTTP: 200 OK\nWaktu respons: ${result.latencyMs} ms\nHasil diterima: ${result.resultCount}\nPagination: ${result.nextCursorAvailable ? 'tersedia' : 'tidak ada halaman lanjutan'}`);
    } catch (error) {
      await env.replyV1(`❌ *TIKTOK PROVIDER BELUM LOLOS PEMERIKSAAN*\n${cleanText(error?.message || error, 220)}\nPeriksa xeryuuSettingsApiKeys.lurkApiKey pada settings.js, lalu jalankan .ttscrollcheck lagi.`);
    }
    return true;
  }
};

globalThis[ROOT_KEY].api = api;
export default api;
