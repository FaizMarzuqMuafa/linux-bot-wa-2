const DEFAULT_BASE = 'https://api.isan.eu.org/nickname';
let fetchImpl = globalThis.fetch;
const inFlight = new Map();

export class GameLookupError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'GameLookupError';
    this.code = code;
  }
}

const CATALOG = Object.freeze({
  ml: { slug: 'ml', name: 'Mobile Legends: Bang Bang', zoneRequired: true, idMin: 5, idMax: 15, regionNote: 'ID/SEA' },
  ff: { slug: 'ff', name: 'Free Fire', idMin: 5, idMax: 15, regionNote: 'ID/SEA' },
  gi: { slug: 'gi', name: 'Genshin Impact', idMin: 8, idMax: 12 },
  hi: { slug: 'hi', name: 'Honkai Impact 3rd', idMin: 5, idMax: 15 },
  hsr: { slug: 'hsr', name: 'Honkai: Star Rail', idMin: 8, idMax: 12 },
  la: { slug: 'la', name: 'LifeAfter', idMin: 5, idMax: 20 },
  ld: { slug: 'ld', name: 'Love and Deepspace', idMin: 5, idMax: 20 },
  mcgg: { slug: 'mcgg', name: 'Magic Chess: Go Go', idMin: 5, idMax: 20 },
  pb: { slug: 'pb', name: 'Point Blank', idMin: 5, idMax: 20 },
  pgr: { slug: 'pgr', name: 'Punishing: Gray Raven', idMin: 5, idMax: 20 },
  sm: { slug: 'sm', name: 'Sausage Man', idMin: 5, idMax: 20 },
  sus: { slug: 'sus', name: 'Super Sus', idMin: 5, idMax: 20 },
  valo: { slug: 'valo', name: 'Valorant', idMin: 3, idMax: 40, allowTag: true },
  zzz: { slug: 'zzz', name: 'Zenless Zone Zero', idMin: 8, idMax: 12 },
  aov: { slug: 'aov', name: 'Arena of Valor', idMin: 5, idMax: 20, regionNote: 'ID/SEA' },
  cod: { slug: 'cod', name: 'Call of Duty: Mobile', idMin: 5, idMax: 25, regionNote: 'ID/SEA' }
});

const ALIASES = Object.freeze({
  mlbb: 'ml', 'mobile legends': 'ml', 'mobile legends bang bang': 'ml', 'mobilelegend': 'ml',
  freefire: 'ff', 'free fire': 'ff',
  genshin: 'gi', 'genshin impact': 'gi',
  'honkai impact': 'hi', 'honkai impact 3': 'hi', 'honkai impact 3rd': 'hi',
  'star rail': 'hsr', 'honkai star rail': 'hsr', 'honkai: star rail': 'hsr',
  lifeafter: 'la', 'love and deepspace': 'ld', 'magic chess go go': 'mcgg',
  'magic chess': 'mcgg', 'point blank': 'pb', 'punishing gray raven': 'pgr',
  'sausage man': 'sm', 'super sus': 'sus', valorant: 'valo',
  'zenless zone zero': 'zzz', 'call of duty mobile': 'cod', codm: 'cod',
  'arena of valor': 'aov'
});

function normalizeGame(value) {
  const raw = String(value || '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  const code = ALIASES[raw] || raw;
  if (!CATALOG[code]) {
    throw new GameLookupError('INVALID', `Game tidak didukung. Gunakan: ${Object.entries(CATALOG).map(([key, item]) => `${key} (${item.name})`).join(', ')}.`);
  }
  return { code, ...CATALOG[code] };
}

function cleanIdentifier(value, game) {
  const input = String(value || '').trim();
  if (!input) throw new GameLookupError('INVALID', `Masukkan ID ${game.name}.`);
  if (game.allowTag) {
    if (!/^[A-Za-z0-9_.-]{3,20}#[A-Za-z0-9]{2,8}$/.test(input)) {
      throw new GameLookupError('INVALID', 'Format Valorant harus RiotID#Tag, contoh: Player#1234.');
    }
  } else if (!new RegExp(`^\\d{${game.idMin},${game.idMax}}$`).test(input)) {
    throw new GameLookupError('INVALID', `ID ${game.name} harus berupa ${game.idMin}–${game.idMax} digit.`);
  }
  return input;
}

function safeMessage(value) {
  return String(value || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 240);
}

function explicitlyMissingAccount(message) {
  const value = String(message || '').toLowerCase();
  const missing = String.raw`(?:not[\s_-]?found|does not exist|doesn't exist|tidak ditemukan|akun tidak ada|no result)`;
  const subject = '(?:player|user|account|profile|nickname|username|game id|id)';
  return new RegExp(`(?:${subject}).{0,60}${missing}|${missing}.{0,60}(?:${subject})`, 'i').test(value);
}

export async function lookupGameNickname(gameInput, playerId, serverOrZone = '') {
  const game = normalizeGame(gameInput);
  const id = cleanIdentifier(playerId, game);
  const server = String(serverOrZone || '').trim();

  if (game.zoneRequired && !/^\d{1,6}$/.test(server)) {
    throw new GameLookupError('INVALID', 'Mobile Legends membutuhkan User ID dan Zone ID. Contoh: .cekidml 1264042367 15139');
  }
  if (server && !/^[A-Za-z0-9_-]{1,16}$/.test(server)) {
    throw new GameLookupError('INVALID', 'Zone/server hanya boleh berisi huruf, angka, garis bawah, atau strip.');
  }

  const cacheKey = `${game.code}:${id}:${server}`;
  if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

  const once = async () => {
    const base = String(process.env.XERYUU_GAME_NICKNAME_API || DEFAULT_BASE).replace(/\/+$/, '');
    let url;
    try {
      url = new URL(`${base}/${game.slug}`);
    } catch {
      throw new GameLookupError('CONFIG', 'Alamat provider validasi game tidak benar.');
    }
    url.searchParams.set('id', id);
    if (server) url.searchParams.set(game.code === 'ml' ? 'server' : 'server', server);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    let response;
    let payload;
    try {
      if (typeof fetchImpl !== 'function') throw new Error('fetch tidak tersedia pada Node.js runtime.');
      response = await fetchImpl(url.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          accept: 'application/json',
          'user-agent': 'Xeryuu-MD-GameNicknameValidator/1.0'
        }
      });
      const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();
      const bodyText = await response.text();
      try { payload = JSON.parse(bodyText); } catch {
        throw new GameLookupError('PROVIDER', 'Provider validasi game mengirim respons bukan JSON. ID belum dapat dipastikan.');
      }

      if (response.status === 401 || response.status === 403) {
        throw new GameLookupError('CONFIG', 'Provider validasi game menolak permintaan. Coba lagi nanti atau periksa konfigurasi jaringan.');
      }
      if (response.status === 429) {
        throw new GameLookupError('PROVIDER', 'Provider validasi game sedang membatasi permintaan (HTTP 429).');
      }
      if (response.status >= 500) {
        throw new GameLookupError('PROVIDER', `Provider validasi game sedang bermasalah (HTTP ${response.status}).`);
      }
      if (!response.ok && response.status !== 404) {
        throw new GameLookupError('PROVIDER', `Provider validasi game membalas HTTP ${response.status}.`);
      }
      if (response.status === 404) {
        const message = safeMessage(payload?.message || payload?.error || payload?.msg);
        if (explicitlyMissingAccount(message) || /invalid (?:player|user|account)?\s*id/i.test(message)) {
          throw new GameLookupError('NOT_FOUND', message || `Akun ${game.name} tidak ditemukan oleh provider.`);
        }
        throw new GameLookupError('PROVIDER', `Provider membalas HTTP 404 tanpa keterangan akun tidak ditemukan. ID belum dapat dipastikan.`);
      }

      if (payload?.success === false) {
        const message = safeMessage(payload.message || payload.error || payload.msg);
        if (explicitlyMissingAccount(message) || /invalid (?:player|user|account)?\s*id/i.test(message)) {
          throw new GameLookupError('NOT_FOUND', message || `Akun ${game.name} tidak ditemukan.`);
        }
        throw new GameLookupError('PROVIDER', message || 'Provider gagal memverifikasi ID. Ini bukan bukti bahwa akun tidak ada.');
      }
      if (payload?.success !== true) {
        throw new GameLookupError('PROVIDER', 'Respons provider tidak memiliki status validasi yang dapat dipercaya. ID belum dapat dipastikan.');
      }

      const nickname = String(payload.name || payload.nickname || payload.data?.name || payload.data?.nickname || payload.result?.name || payload.result?.nickname || '').trim();
      if (!nickname) {
        throw new GameLookupError('PROVIDER', 'Provider menyatakan respons berhasil tetapi tidak mengembalikan nickname. ID belum dapat dipastikan.');
      }
      const returnedId = payload.id == null ? '' : String(payload.id).trim();
      const returnedServer = payload.server == null ? '' : String(payload.server).trim();
      if (returnedId && returnedId !== id) {
        throw new GameLookupError('PROVIDER', 'ID yang dikembalikan provider tidak cocok dengan ID yang diminta. Hasil dibatalkan agar tidak salah akun.');
      }
      if (game.zoneRequired && returnedServer && returnedServer !== server) {
        throw new GameLookupError('PROVIDER', 'Zone yang dikembalikan provider tidak cocok. Hasil dibatalkan agar tidak salah akun.');
      }

      return {
        ok: true,
        game: game.name,
        gameCode: game.code,
        id,
        server: server || returnedServer,
        nickname,
        provider: 'Isan Nickname API (lookup berbasis data Codashop)',
        regionNote: game.regionNote || '',
        sourceUrl: url.toString()
      };
    } catch (error) {
      if (error instanceof GameLookupError) throw error;
      if (error?.name === 'AbortError') {
        throw new GameLookupError('NETWORK', 'Provider validasi game timeout setelah 9 detik. Ini bukan bukti bahwa akun tidak ada.');
      }
      throw new GameLookupError('NETWORK', `Tidak dapat menghubungi provider validasi game: ${safeMessage(error?.message) || 'network error'}. Ini bukan bukti bahwa akun tidak ada.`);
    } finally {
      clearTimeout(timer);
    }
  };

  // Gangguan sesaat (koneksi putus / HTTP 5xx) diulang sekali agar ID yang valid tidak gagal hanya karena provider tersendat.
  // Timeout tidak diulang supaya user tidak menunggu dua kali lipat.
  const transient = error => error instanceof GameLookupError &&
    ((error.code === 'NETWORK' && !/timeout/i.test(error.message)) || (error.code === 'PROVIDER' && /HTTP 5\d\d/.test(error.message)));
  const task = (async () => {
    try {
      return await once();
    } catch (error) {
      if (!transient(error)) throw error;
      await new Promise(resolve => setTimeout(resolve, 700));
      return once();
    }
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    if (inFlight.get(cacheKey) === task) inFlight.delete(cacheKey);
  }
}

export const GAME_CATALOG = CATALOG;
export const _internal = {
  setFetchForTests(fn) { fetchImpl = fn; },
  resetFetch() { fetchImpl = globalThis.fetch; },
  clearInFlight() { inFlight.clear(); },
  normalizeGame
};

export default { lookupGameNickname, GameLookupError, GAME_CATALOG };
