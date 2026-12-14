import { setTimeout as delay } from 'node:timers/promises';

const TIMEOUT_MS = Math.max(15000, Math.min(120000, Number(process.env.XERYUU_AI_IMAGE_TIMEOUT_MS) || 75000));
const PROVIDERS = [
  { name: 'Nexray Text2Image', buildUrl: prompt => `https://api.nexray.eu.cc/ai/v1/text2image?prompt=${encodeURIComponent(prompt)}` },
  { name: 'Nexray Flux v1', buildUrl: prompt => `https://api.nexray.eu.cc/ai/v1/flux?prompt=${encodeURIComponent(prompt)}` },
  { name: 'Fast Flux fallback', buildUrl: prompt => `https://fast-flux-demo.replicate.workers.dev/api/generate-image?text=${encodeURIComponent(prompt)}` }
];

function imageMime(buffer) {
  if (Buffer.isBuffer(buffer) && buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (Buffer.isBuffer(buffer) && buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (Buffer.isBuffer(buffer) && buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (Buffer.isBuffer(buffer) && buffer.length >= 12 && buffer.toString('ascii', 4, 12).includes('ftypavif')) return 'image/avif';
  return null;
}

function findImageCandidate(value, depth = 0) {
  if (depth > 6 || value == null) return null;
  if (typeof value === 'string') {
    const string = value.trim();
    if (/^https:\/\//i.test(string)) return { url: string };
    const dataUrl = string.match(/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,([A-Za-z0-9+/=\r\n]+)$/i);
    if (dataUrl) return { buffer: Buffer.from(dataUrl[1].replace(/\s/g, ''), 'base64') };
    if (string.length > 256 && /^[A-Za-z0-9+/=\r\n]+$/.test(string) && string.length % 4 === 0) {
      const buffer = Buffer.from(string.replace(/\s/g, ''), 'base64');
      if (imageMime(buffer)) return { buffer };
    }
    return null;
  }
  if (Array.isArray(value)) {
    for (const entry of value) { const found = findImageCandidate(entry, depth + 1); if (found) return found; }
    return null;
  }
  if (typeof value === 'object') {
    for (const key of ['url', 'image_url', 'imageUrl', 'image', 'images', 'output', 'result', 'data', 'content', 'file']) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        const found = findImageCandidate(value[key], depth + 1);
        if (found) return found;
      }
    }
  }
  return null;
}

async function parseImageResponse(response, providerName) {
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).slice(0, 200);
    throw new Error(`${providerName}: HTTP ${response.status}${detail ? ` — ${detail}` : ''}`);
  }
  const contentType = String(response.headers.get('content-type') || '').toLowerCase();
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length) throw new Error(`${providerName}: respons kosong.`);
  const directMime = imageMime(bytes);
  if (contentType.startsWith('image/') || directMime) {
    if (!directMime) throw new Error(`${providerName}: file gambar tidak valid.`);
    return { buffer: bytes, mime: directMime };
  }
  if (contentType.includes('json') || bytes.toString('utf8', 0, Math.min(bytes.length, 32)).trimStart().startsWith('{') || bytes.toString('utf8', 0, Math.min(bytes.length, 32)).trimStart().startsWith('[')) {
    let data;
    try { data = JSON.parse(bytes.toString('utf8')); }
    catch { throw new Error(`${providerName}: JSON tidak valid.`); }
    const candidate = findImageCandidate(data);
    if (!candidate) throw new Error(`${providerName}: respons tidak memiliki gambar atau URL gambar.`);
    if (candidate.buffer) {
      const mime = imageMime(candidate.buffer);
      if (!mime) throw new Error(`${providerName}: data base64 bukan gambar valid.`);
      return { buffer: candidate.buffer, mime };
    }
    const resultUrl = new URL(candidate.url);
    if (resultUrl.protocol !== 'https:') throw new Error(`${providerName}: URL hasil harus HTTPS.`);
    const resultResponse = await fetch(resultUrl, { headers: { Accept: 'image/png,image/jpeg,image/webp,image/avif' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!resultResponse.ok) throw new Error(`${providerName}: unduh hasil HTTP ${resultResponse.status}.`);
    const buffer = Buffer.from(await resultResponse.arrayBuffer());
    const mime = imageMime(buffer);
    if (!mime) throw new Error(`${providerName}: URL hasil tidak berisi file gambar valid.`);
    return { buffer, mime };
  }
  throw new Error(`${providerName}: tipe respons tidak didukung (${contentType || 'tidak diketahui'}).`);
}

export async function generateTextImage(prompt, { providers = PROVIDERS } = {}) {
  const cleanPrompt = String(prompt || '').trim();
  if (!cleanPrompt) throw new TypeError('Prompt gambar tidak boleh kosong.');
  if (cleanPrompt.length > 1200) throw new RangeError('Prompt maksimal 1200 karakter.');
  const errors = [];
  for (const provider of providers) {
    try {
      const response = await fetch(provider.buildUrl(cleanPrompt), {
        headers: { Accept: 'image/png,image/jpeg,image/webp,image/avif,application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      const result = await parseImageResponse(response, provider.name);
      return { ...result, provider: provider.name };
    } catch (error) {
      errors.push(`${provider.name}: ${String(error?.message || error).slice(0, 180)}`);
      await delay(150);
    }
  }
  throw new Error(`Semua provider gambar gagal. ${errors.join(' | ')}`.slice(0, 950));
}

export const AI_IMAGE_PROVIDER_NAMES = Object.freeze(PROVIDERS.map(provider => provider.name));
