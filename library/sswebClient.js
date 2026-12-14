const PRIMARY_SCREENSHOT_ENDPOINT = 'https://shinana-bentosnap.hf.space/api/screenshot';
const THUM_IO_BASE = 'https://image.thum.io/get/png/noanimate/width';
const MAX_IMAGE_BYTES = 18 * 1024 * 1024;

export const SS_VIEWS = {
  desktop: { label: 'Desktop', device: 'desktop_fhd', orient: 'landscape', alias: ['dekstop', 'pc', 'komputer', 'laptop'] },
  horizontal: { label: 'Horizontal', device: 'tablet', orient: 'landscape', alias: ['landscape', 'mendatar'] },
  hp: { label: 'HP', device: 'mobile', orient: 'portrait', alias: ['phone', 'mobile', 'handphone', 'android', 'iphone'] },
  vertikal: { label: 'Vertikal', device: 'tablet', orient: 'portrait', alias: ['vertical', 'portrait', 'tegak'] }
};

export function findView(word) {
  const w = String(word || '').toLowerCase();
  return Object.keys(SS_VIEWS).find(key => key === w || SS_VIEWS[key].alias.includes(w)) || '';
}

export async function fitOrientation(buffer, orient) {
  let sharp;
  try { sharp = (await import('sharp')).default; } catch { return buffer; }
  try {
    const { width, height } = await sharp(buffer).metadata();
    if (!width || !height) return buffer;
    if (orient === 'landscape' && height > width) return await sharp(buffer).extract({ left: 0, top: 0, width, height: Math.round(width * 10 / 16) }).png().toBuffer();
    if (orient === 'portrait' && width > height) {
      const w = Math.round(height * 9 / 16);
      return await sharp(buffer).extract({ left: Math.round((width - w) / 2), top: 0, width: w, height }).png().toBuffer();
    }
  } catch {}
  return buffer;
}

function isPrivateIPv4(hostname) {
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some(part => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [a, b] = parts;
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

export function validateScreenshotUrl(input) {
  let value = String(input ?? '').trim();
  if (!value) throw new Error('Masukkan URL website. Contoh: .ssweb https://example.com');
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;

  let url;
  try { url = new URL(value); }
  catch { throw new Error('URL tidak valid. Gunakan alamat seperti https://example.com.'); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('URL hanya boleh memakai HTTP atau HTTPS.');
  if (url.username || url.password) throw new Error('URL yang berisi username/password tidak didukung.');
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') ||
      host === '::1' || host === '::' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:') ||
      isPrivateIPv4(host)) {
    throw new Error('SSWEB hanya menerima alamat website publik, bukan localhost atau alamat jaringan privat.');
  }
  url.hash = '';
  return url;
}

function looksLikeImage(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const png = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const gif = buffer.subarray(0, 3).toString() === 'GIF';
  const webp = buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
  return png || jpeg || gif || webp;
}

async function readLimited(response) {
  const declared = Number(response.headers?.get?.('content-length') || 0);
  if (declared > MAX_IMAGE_BYTES) throw new Error('Hasil screenshot melebihi batas 18 MiB.');
  const data = Buffer.from(await response.arrayBuffer());
  if (data.length > MAX_IMAGE_BYTES) throw new Error('Hasil screenshot melebihi batas 18 MiB.');
  return data;
}

async function responseError(response, providerName) {
  let detail = '';
  try { detail = (await response.text()).trim().slice(0, 240); } catch {}
  return new Error(`${providerName} HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
}

function findImageUrl(payload) {
  const candidates = [
    payload?.url, payload?.imageUrl, payload?.image_url, payload?.image,
    payload?.result?.url, payload?.result?.imageUrl, payload?.result?.image_url, payload?.result?.image,
    payload?.data?.url, payload?.data?.imageUrl, payload?.data?.image_url, payload?.data?.image,
    payload?.result?.data?.url, payload?.data?.result?.url
  ];
  return candidates.find(value => typeof value === 'string' && /^https?:\/\//i.test(value.trim()))?.trim() || '';
}

async function fetchImageUrl(imageUrl, fetchImpl, providerName) {
  const url = new URL(imageUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error(`${providerName} memberikan URL gambar yang tidak valid.`);
  }
  const response = await fetchImpl(url.toString(), { signal: AbortSignal.timeout(35000), headers: { Accept: 'image/*' } });
  if (!response.ok) throw await responseError(response, `${providerName} image`);
  const bytes = await readLimited(response);
  if (!looksLikeImage(bytes)) throw new Error(`${providerName} tidak mengembalikan data gambar yang valid.`);
  return bytes;
}

async function requestPrimaryScreenshot(target, device, fetchImpl) {
  const response = await fetchImpl(PRIMARY_SCREENSHOT_ENDPOINT, {
    method: 'POST',
    headers: { Accept: 'application/json, image/*;q=0.9', 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: target.toString(), device, dark_mode: false, wait_ms: 1500 }),
    signal: AbortSignal.timeout(45000)
  });
  if (!response.ok) throw await responseError(response, 'Provider screenshot utama');

  const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();
  if (contentType.startsWith('image/')) {
    const buffer = await readLimited(response);
    if (!looksLikeImage(buffer)) throw new Error('Provider utama mengirim konten image/* yang bukan data gambar valid.');
    return buffer;
  }

  const raw = await response.text();
  let payload;
  try { payload = JSON.parse(raw); } catch { payload = null; }
  if (payload?.status === false || payload?.success === false) {
    throw new Error(`Provider screenshot utama menolak permintaan: ${String(payload?.message || payload?.error || 'respons status=false').slice(0, 180)}`);
  }
  const imageUrl = findImageUrl(payload) || (raw.trim().startsWith('https://') || raw.trim().startsWith('http://') ? raw.trim() : '');
  if (!imageUrl) throw new Error('Provider screenshot utama tidak mengembalikan URL gambar yang dikenali.');
  return fetchImageUrl(imageUrl, fetchImpl, 'Provider screenshot utama');
}

async function requestThumFallback(target, device, fetchImpl) {
  const width = /mobile|tablet/i.test(String(device)) ? 600 : 1200;
  const screenshotUrl = `${THUM_IO_BASE}/${width}/${target.toString()}`;
  const response = await fetchImpl(screenshotUrl, {
    method: 'GET',
    headers: { Accept: 'image/png,image/*;q=0.9', 'User-Agent': 'Xeryuu-MD/18.0' },
    signal: AbortSignal.timeout(40000)
  });
  if (!response.ok) throw await responseError(response, 'Fallback Thum.io');
  const buffer = await readLimited(response);
  if (!looksLikeImage(buffer)) {
    const type = response.headers?.get?.('content-type') || 'unknown';
    throw new Error(`Fallback Thum.io tidak mengirim gambar valid (Content-Type: ${type}).`);
  }
  return buffer;
}

export async function takeWebsiteScreenshot(input, options = {}) {
  const target = validateScreenshotUrl(input);
  const view = SS_VIEWS[options.view];
  const device = String(view?.device || options.device || 'desktop_fhd');
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('Fetch tidak tersedia di runtime Node.js.');
  const finish = async buffer => (view ? fitOrientation(buffer, view.orient) : buffer);

  let primaryError;
  try {
    return { buffer: await finish(await requestPrimaryScreenshot(target, device, fetchImpl)), provider: 'Shinana BentoSnap', url: target.toString() };
  } catch (error) {
    primaryError = error;
  }

  try {
    return { buffer: await finish(await requestThumFallback(target, device, fetchImpl)), provider: 'Thum.io (fallback, perangkat tidak diemulasi)', url: target.toString(), primaryError: primaryError.message };
  } catch (fallbackError) {
    throw new Error(`SSWEB gagal. Utama: ${primaryError.message}. Fallback: ${fallbackError.message}`);
  }
}

export function isValidImageBuffer(buffer) { return looksLikeImage(buffer); }

export default { takeWebsiteScreenshot, validateScreenshotUrl, isValidImageBuffer, SS_VIEWS, findView, fitOrientation };
