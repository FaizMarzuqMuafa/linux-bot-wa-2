const DEFAULT_BASE_URL = 'https://apiii-xrina.my.id';
const DEFAULT_REACTION = '👍';
const MAX_REACTIONS = 4;

export function parseChannelPostUrl(value) {
  let url;
  try { url = new URL(String(value || '').trim()); }
  catch { throw new Error('Link tidak valid. Kirim link pesan WhatsApp Channel, bukan link profil channel.'); }

  if (!['http:', 'https:'].includes(url.protocol) || !['whatsapp.com', 'www.whatsapp.com'].includes(url.hostname.toLowerCase())) {
    throw new Error('Link tidak valid. Gunakan link pesan WhatsApp Channel.');
  }
  const match = /^\/channel\/([A-Za-z0-9_-]+)\/(\d+)\/?$/.exec(url.pathname);
  if (!match) {
    throw new Error('Link harus berupa tautan pesan channel yang berakhiran ID pesan, misalnya https://whatsapp.com/channel/ID_CHANNEL/153');
  }
  return { url: url.toString(), channelId: match[1], messageId: match[2] };
}

function splitReactions(value) {
  const raw = String(value || DEFAULT_REACTION).trim();
  if (!raw) return [DEFAULT_REACTION];
  if (raw.includes(',')) return raw.split(',').map(part => part.trim()).filter(Boolean);
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(raw), part => part.segment).filter(part => part.trim());
  }
  return [raw];
}

export async function reactToChannel({ url, reaction = DEFAULT_REACTION, apiKey, baseUrl, fetchImpl, timeoutMs = 15000 } = {}) {
  const target = parseChannelPostUrl(url);
  const reactions = splitReactions(reaction);
  if (!reactions.length) throw new Error('Emoji reaction belum diisi.');
  if (reactions.length > MAX_REACTIONS) throw new Error(`Maksimal ${MAX_REACTIONS} emoji dalam satu permintaan provider.`);

  const key = String(apiKey ?? process.env.RIN_RCH_API_KEY ?? process.env.RCH_API_KEY ?? 'Rin-rch').trim();
  if (!key) throw new Error('API key Rin belum diatur. Isi RIN_RCH_API_KEY di environment bot.');

  const base = String(baseUrl ?? process.env.RIN_RCH_BASE_URL ?? DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
  const endpoint = new URL(`${base}/tools/rch`);
  endpoint.searchParams.set('url', target.url);
  endpoint.searchParams.set('reaction', reactions.join(','));
  endpoint.searchParams.set('apikey', key);

  const doFetch = fetchImpl || globalThis.fetch;
  if (typeof doFetch !== 'function') throw new Error('Fetch tidak tersedia. Gunakan Node.js 18 atau lebih baru.');

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  let response;
  let bodyText = '';
  try {
    response = await doFetch(endpoint.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json', 'User-Agent': 'Xeryuu-MD/18.0' },
      signal: controller?.signal
    });
    bodyText = await response.text().catch(() => '');
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`Permintaan Rin API timeout setelah ${Math.ceil(timeoutMs / 1000)} detik.`);
    throw new Error(`Rin API tidak dapat dihubungi: ${error?.message || error}`);
  } finally {
    if (timer) clearTimeout(timer);
  }

  let json = null;
  try { json = bodyText ? JSON.parse(bodyText) : null; } catch {}
  if (response.status === 404) {
    throw new Error(`Endpoint Rin API mengembalikan HTTP 404. Base URL aktif: ${base}. Domain lama api vercel sudah tidak dipakai; periksa RIN_RCH_BASE_URL jika domain API kamu berbeda.`);
  }
  if (!response.ok) {
    const detail = String(json?.message || json?.error || bodyText || `HTTP ${response.status}`).replace(/[\r\n]+/g, ' ').slice(0, 220);
    if (response.status === 401 || response.status === 403) throw new Error(`API key Rin ditolak (HTTP ${response.status}). Periksa RIN_RCH_API_KEY di environment bot.`);
    if (response.status === 429) throw new Error(`Batas permintaan reaction provider tercapai (HTTP 429): ${detail}`);
    throw new Error(`Rin API mengembalikan HTTP ${response.status}: ${detail}`);
  }
  if (!json || json.status !== true) {
    throw new Error(String(json?.message || json?.error || 'Provider tidak mengonfirmasi reaction berhasil.').slice(0, 220));
  }

  return {
    ok: true,
    status: response.status,
    url: target.url,
    channelId: target.channelId,
    messageId: target.messageId,
    reactions,
    data: json.data || {},
    message: json.message || json.data?.message || 'Reaction berhasil diproses.'
  };
}

export default { reactToChannel, parseChannelPostUrl };
