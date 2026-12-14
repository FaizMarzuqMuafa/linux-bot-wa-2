import * as ytSearchModule from 'yt-search';
import * as cheerioModule from 'cheerio';

const yts = ytSearchModule.default ?? ytSearchModule;
const cheerio = cheerioModule.default ?? cheerioModule;

const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
const TIMEOUT_MS = 12000;
const MAX_PER_GROUP = 8;
const CHUNK_LIMIT = 3400;

const VARIANT_QUERIES = {
  youtube: ['', ' remix', ' dj', ' dj remix', ' slowed reverb', ' sped up nightcore', ' cover', ' jedag jedug'],
  soundcloud: ['', ' remix', ' dj', ' bootleg'],
  mixcloud: ['', ' dj remix'],
  dailymotion: ['', ' remix'],
};

const GROUPS = [
  ['original', '🎵 ORIGINAL / OFFICIAL'],
  ['remix', '🔁 REMIX / EDIT / BOOTLEG'],
  ['dj', '🎧 DJ / JEDAG JEDUG / BREAKBEAT'],
  ['slowed', '🌙 SLOWED / REVERB'],
  ['sped', '⚡ SPED UP / NIGHTCORE'],
  ['mashup', '🧩 MASHUP'],
  ['cover', '🎤 COVER / ACOUSTIC / LIVE'],
  ['instrumental', '🎹 INSTRUMENTAL / KARAOKE'],
  ['lirik', '📝 LIRIK VIDEO'],
];

const STOPWORDS = new Set(['the', 'a', 'an', 'of', 'and', 'by', 'ft', 'feat', 'x', 'dan', 'yang', 'di']);

function withTimeout(ms = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, done: () => clearTimeout(timer) };
}

async function getJson(url, headers = {}) {
  const t = withTimeout();
  try {
    const res = await fetch(url, { signal: t.signal, headers: { 'user-agent': UA, accept: 'application/json', ...headers } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally { t.done(); }
}

async function getText(url, headers = {}) {
  const t = withTimeout();
  try {
    const res = await fetch(url, { signal: t.signal, headers: { 'user-agent': UA, ...headers } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally { t.done(); }
}

const enc = encodeURIComponent;
const clean = (v, max = 90) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

function tokens(text) {
  return clean(text, 300).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/)
    .filter(t => t && !STOPWORDS.has(t));
}

function relevance(queryTokens, title, artist) {
  if (!queryTokens.length) return 1;
  const hay = ` ${tokens(`${title} ${artist}`).join(' ')} `;
  let hit = 0;
  for (const t of queryTokens) if (hay.includes(t)) hit++;
  return hit / queryTokens.length;
}

function classify(title) {
  const t = String(title || '').toLowerCase();
  if (/\bmash\s?up\b/.test(t)) return 'mashup';
  if (/\b(dj|jedag|jedug|breakbeat|funkot|fullbass|full bass|dugem|inul)\b/.test(t)) return 'dj';
  if (/\b(sped\s?up|speed\s?up|speed up|nightcore|8d)\b/.test(t)) return 'sped';
  if (/\b(slowed|reverb|slow\s?\+?\s?reverb)\b/.test(t)) return 'slowed';
  if (/\b(remix|rmx|bootleg|rework|flip|vip mix|club mix|edit)\b/.test(t)) return 'remix';
  if (/\b(instrumental|karaoke|off vocal|minus one)\b/.test(t)) return 'instrumental';
  if (/\b(cover|acoustic|unplugged|live|ukulele|piano ver)\b/.test(t)) return 'cover';
  if (/\b(lyrics?|lirik|lyric video)\b/.test(t)) return 'lirik';
  return 'original';
}

// ---------- Provider ----------
// Tiap provider mengembalikan array { title, artist, url, source }.

async function searchYouTube(q, suffix) {
  const out = await yts(`${q}${suffix}`);
  const videos = Array.isArray(out?.videos) ? out.videos : [];
  return videos.slice(0, 8).map(v => ({
    title: v.title, artist: v.author?.name, url: v.url, source: 'YouTube', extra: v.timestamp,
  }));
}

let scClientId = null;
let scClientIdAt = 0;
async function getSoundCloudClientId() {
  if (scClientId && Date.now() - scClientIdAt < 6 * 3600 * 1000) return scClientId;
  const html = await getText('https://soundcloud.com/');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+sndcdn\.com[^"]+\.js)"/g)].map(m => m[1]).reverse();
  for (const src of scripts.slice(0, 6)) {
    const js = await getText(src).catch(() => '');
    const hit = js.match(/client_id\s*[:=]\s*"([a-zA-Z0-9]{20,})"/);
    if (hit) { scClientId = hit[1]; scClientIdAt = Date.now(); return scClientId; }
  }
  throw new Error('client_id SoundCloud tidak ditemukan');
}

async function searchSoundCloud(q, suffix) {
  const clientId = await getSoundCloudClientId();
  const data = await getJson(`https://api-v2.soundcloud.com/search/tracks?q=${enc(q + suffix)}&client_id=${clientId}&limit=10`);
  return (data?.collection || []).map(t => ({
    title: t.title, artist: t.user?.username || t.publisher_metadata?.artist, url: t.permalink_url, source: 'SoundCloud',
  }));
}

async function searchMixcloud(q, suffix) {
  const data = await getJson(`https://api.mixcloud.com/search/?q=${enc(q + suffix)}&type=cloudcast&limit=10`);
  return (data?.data || []).map(t => ({ title: t.name, artist: t.user?.name, url: t.url, source: 'Mixcloud' }));
}

async function searchDailymotion(q, suffix) {
  const data = await getJson(`https://api.dailymotion.com/videos?search=${enc(q + suffix)}&fields=title,url,owner.screenname&limit=6`);
  return (data?.list || []).map(t => ({ title: t.title, artist: t['owner.screenname'], url: t.url, source: 'Dailymotion' }));
}

async function searchITunes(q) {
  const data = await getJson(`https://itunes.apple.com/search?term=${enc(q)}&media=music&entity=song&limit=10`);
  return (data?.results || []).map(t => ({
    title: t.trackName, artist: t.artistName, url: t.trackViewUrl, source: 'Apple Music', extra: t.collectionName,
  }));
}

async function searchDeezer(q) {
  const data = await getJson(`https://api.deezer.com/search?q=${enc(q)}&limit=10`);
  return (data?.data || []).map(t => ({ title: t.title, artist: t.artist?.name, url: t.link, source: 'Deezer' }));
}

async function searchSaavn(q) {
  const data = await getJson(`https://www.jiosaavn.com/api.php?__call=search.getResults&q=${enc(q)}&p=1&n=10&_format=json&_marker=0&ctx=web6dot0&api_version=4`);
  return (data?.results || []).map(t => ({
    title: t.title, artist: t.more_info?.artistMap?.primary_artists?.[0]?.name || t.subtitle, url: t.perma_url, source: 'JioSaavn',
  }));
}

async function searchBandcamp(q) {
  const html = await getText(`https://bandcamp.com/search?q=${enc(q)}&item_type=t`);
  const $ = cheerio.load(html);
  const rows = [];
  $('li.searchresult').slice(0, 8).each((_, el) => {
    const a = $(el).find('.heading a').first();
    const url = String(a.attr('href') || '').split('?')[0];
    if (!url) return;
    const sub = clean($(el).find('.subhead').text(), 120);
    rows.push({ title: clean(a.text()), artist: sub.replace(/^from .*? by /i, '').replace(/^by /i, ''), url, source: 'Bandcamp' });
  });
  return rows;
}

async function searchArchive(q) {
  const query = `(${q}) AND mediatype:audio`;
  const data = await getJson(`https://archive.org/advancedsearch.php?q=${enc(query)}&fl[]=identifier&fl[]=title&fl[]=creator&rows=8&output=json`);
  return (data?.response?.docs || []).map(d => ({
    title: d.title, artist: Array.isArray(d.creator) ? d.creator[0] : d.creator, url: `https://archive.org/details/${d.identifier}`, source: 'Archive.org',
  }));
}

async function searchMusicBrainz(q) {
  const data = await getJson(`https://musicbrainz.org/ws/2/recording?query=${enc(q)}&fmt=json&limit=8`, { 'user-agent': 'XeryuuMD/18 (whatmusic2)' });
  return (data?.recordings || []).map(r => ({
    title: r.title + (r.disambiguation ? ` (${r.disambiguation})` : ''),
    artist: (r['artist-credit'] || []).map(a => a.name).join(', '),
    url: `https://musicbrainz.org/recording/${r.id}`,
    source: 'MusicBrainz',
  }));
}

function buildJobs(q) {
  const jobs = [];
  const add = (name, fn, ...args) => jobs.push({ name, run: () => fn(q, ...args) });
  for (const s of VARIANT_QUERIES.youtube) add('YouTube', searchYouTube, s);
  for (const s of VARIANT_QUERIES.soundcloud) add('SoundCloud', searchSoundCloud, s);
  for (const s of VARIANT_QUERIES.mixcloud) add('Mixcloud', searchMixcloud, s);
  for (const s of VARIANT_QUERIES.dailymotion) add('Dailymotion', searchDailymotion, s);
  add('Apple Music', searchITunes);
  add('Deezer', searchDeezer);
  add('JioSaavn', searchSaavn);
  add('Bandcamp', searchBandcamp);
  add('Archive.org', searchArchive);
  add('MusicBrainz', searchMusicBrainz);
  return jobs;
}

async function collect(q) {
  const jobs = buildJobs(q);
  const settled = await Promise.allSettled(jobs.map(j => j.run()));
  const queryTokens = tokens(q);
  const need = queryTokens.length <= 2 ? 1 : 0.6;
  const seen = new Set();
  const items = [];
  const okSources = new Set();
  const failedSources = new Set();

  settled.forEach((r, i) => {
    const name = jobs[i].name;
    if (r.status !== 'fulfilled') { failedSources.add(name); return; }
    okSources.add(name);
    for (const it of r.value) {
      const url = String(it?.url || '').trim();
      if (!url || !it.title) continue;
      const key = url.replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();
      if (seen.has(key)) continue;
      const score = relevance(queryTokens, it.title, it.artist);
      if (score < need) continue;
      seen.add(key);
      items.push({ ...it, url, score, group: classify(it.title) });
    }
  });

  for (const s of okSources) failedSources.delete(s);
  return { items, okSources: [...okSources], failedSources: [...failedSources] };
}

function pickForGroup(list) {
  // Urut skor tertinggi, lalu sebar antar sumber supaya tidak didominasi satu platform.
  const sorted = [...list].sort((a, b) => b.score - a.score);
  const perSource = new Map();
  const picked = [];
  for (const it of sorted) {
    const n = perSource.get(it.source) || 0;
    if (n >= 3) continue;
    perSource.set(it.source, n + 1);
    picked.push(it);
    if (picked.length >= MAX_PER_GROUP) break;
  }
  return picked;
}

function manualLinks(q) {
  const e = enc(q);
  return [
    `Spotify: https://open.spotify.com/search/${e}`,
    `YouTube Music: https://music.youtube.com/search?q=${e}`,
    `Audiomack: https://audiomack.com/search?q=${e}`,
    `Tidal: https://tidal.com/search?q=${e}`,
    `TikTok: https://www.tiktok.com/search?q=${e}`,
    `Google: https://www.google.com/search?q=${enc(q + ' download mp3 remix dj')}`,
  ];
}

function buildMessages({ q, items, okSources, failedSources, identified }) {
  const lines = [];
  lines.push('🎶 *WHATMUSIC 2*');
  lines.push(`🔎 ${clean(q, 120)}`);
  if (identified) lines.push(`🎙️ Terdeteksi: ${clean(identified, 120)}`);
  lines.push(`📦 ${items.length} hasil • ${okSources.length} sumber aktif`);
  lines.push('');

  let shown = 0;
  for (const [key, label] of GROUPS) {
    const list = pickForGroup(items.filter(i => i.group === key));
    if (!list.length) continue;
    lines.push(`*${label}* (${items.filter(i => i.group === key).length})`);
    for (const it of list) {
      const artist = it.artist ? ` — ${clean(it.artist, 40)}` : '';
      lines.push(`• ${clean(it.title, 70)}${artist}`);
      lines.push(`  [${it.source}] ${it.url}`);
      shown++;
    }
    lines.push('');
  }

  if (!shown) {
    lines.push('❌ Tidak ada hasil yang cocok di sumber otomatis.');
    lines.push('');
  }

  lines.push('🔗 *Cari manual di platform lain:*');
  lines.push(...manualLinks(q));
  if (failedSources.length) {
    lines.push('');
    lines.push(`⚠️ Sumber gagal merespons: ${failedSources.join(', ')}`);
  }

  // Pecah per blok supaya tiap pesan tidak terlalu panjang.
  const chunks = [];
  let buf = '';
  for (const line of lines) {
    if ((buf + '\n' + line).length > CHUNK_LIMIT && buf) { chunks.push(buf); buf = ''; }
    buf += (buf ? '\n' : '') + line;
  }
  if (buf) chunks.push(buf);
  return chunks;
}

// ---------- Deteksi lagu dari audio/video (opsional) ----------

async function identifyAudio(buffer) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: 'audio/mpeg' }), 'sample.mp3');
  form.append('api_token', 'test');
  form.append('return', 'spotify,apple_music');
  const t = withTimeout(25000);
  try {
    const res = await fetch('https://api.audd.io/', { method: 'POST', body: form, signal: t.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.status !== 'success' || !data.result) return null;
    return data.result;
  } finally { t.done(); }
}

async function readQuotedMedia(m) {
  const target = m?.quoted || m;
  const mime = String(target?.mimetype || target?.msg?.mimetype || '');
  if (!/audio|video/i.test(mime)) return null;
  if (typeof target.download !== 'function') return null;
  const buffer = await target.download();
  return Buffer.isBuffer(buffer) && buffer.length ? buffer : null;
}

// ---------- Plugin ----------

export default {
  name: 'tools-whatmusic2',
  commands: ['whatmusic2', 'songfinder2'],
  async execute(context = {}) {
    const { m, conn } = context;
    const prefix = context.prefix || '.';
    const command = context.command || 'whatmusic2';
    const reply = context.replyV1 || context.reply || (async text => conn.sendMessage(m.chat, { text }, { quoted: m }));
    const react = emoji => conn?.sendMessage?.(m.chat, { react: { text: emoji, key: m.key } }).catch(() => null);

    let q = clean(context.text, 200);
    let identified = '';

    try {
      if (!q) {
        const media = await readQuotedMedia(m).catch(() => null);
        if (!media) {
          return reply(
            `🎶 *WHATMUSIC 2*\n\n` +
            `Cari lagu + semua sumbernya (original, remix, DJ, slowed, sped up, cover, dll).\n\n` +
            `Contoh:\n${prefix}${command} night changes\n${prefix}${command} dj kota ini tak sama tanpamu\n` +
            `Atau reply audio/video dengan ${prefix}${command}`
          );
        }
        await react('⏳');
        const track = await identifyAudio(media);
        if (!track) { await react('❌'); return reply('❌ Lagu tidak terdeteksi dari audio/video itu. Coba ketik judulnya.'); }
        q = clean(`${track.artist || ''} ${track.title || ''}`, 200);
        identified = `${track.title || '-'} — ${track.artist || '-'}`;
      } else {
        await react('⏳');
      }

      const { items, okSources, failedSources } = await collect(q);
      const chunks = buildMessages({ q, items, okSources, failedSources, identified });
      for (const text of chunks) await conn.sendMessage(m.chat, { text }, { quoted: m });
      await react(items.length ? '✅' : '❌');
    } catch (error) {
      console.error('[WHATMUSIC2 ERROR]', error?.stack || error);
      await react('❌');
      return reply(`❌ whatmusic2 gagal: ${error?.message || error}`);
    }
    return true;
  },
};
