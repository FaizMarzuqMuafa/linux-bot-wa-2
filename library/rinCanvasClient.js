const DEFAULT_RIN_BASE_URL = 'https://apiii-xrina.my.id';
const MAX_CANVAS_IMAGE_BYTES = 18 * 1024 * 1024;

export const RIN_CANVAS_ENDPOINTS = Object.freeze({
  fakeff: { path: '/canvas/fakeff', params: 2, description: 'Membuat gambar lobby custom Free Fire' },
  fakeff2: { path: '/canvas/fakeff2', params: 1, description: 'Membuat gambar lobby Free Fire palsu versi 2 dari username' },
  fakeffduo: { path: '/canvas/fakeffduo', params: 2, description: 'Membuat gambar lobby Free Fire mode duo' },
  fakegc: { path: '/canvas/fakegc', params: 3, description: 'Mockup tampilan grup WhatsApp iOS' },
  fakegopay: { path: '/canvas/fakegopay', params: 4, description: 'Mockup tampilan saldo GoPay', restricted: 'wallet' },
  'call-andro': { path: '/canvas/call-andro', params: 3, description: 'Mockup tampilan panggilan WhatsApp Android' },
  'call-ios': { path: '/canvas/call-ios', params: 3, description: 'Mockup tampilan panggilan WhatsApp iOS' },
  codesnap: { path: '/canvas/codesnap', params: 5, description: 'Mengubah kode menjadi gambar bergaya Carbon' },
  fakech: { path: '/canvas/fakech', params: 4, description: 'Mockup tampilan saluran WhatsApp iOS' },
  fakedana: { path: '/canvas/fakedana', params: 1, description: 'Mockup tampilan saldo DANA', restricted: 'wallet' }
});

export function parseCanvasParameters(input) {
  const source = String(input || '').trim();
  if (!source) return {};
  const params = {};
  const matcher = /([A-Za-z][A-Za-z0-9_.-]*)=(?:"([^"]*)"|'([^']*)'|(\S+))/g;
  let match;
  let remainder = source;
  while ((match = matcher.exec(source))) {
    const [, key, doubleQuoted, singleQuoted, bare] = match;
    if (Object.prototype.hasOwnProperty.call(params, key)) throw new Error(`Parameter "${key}" ditulis lebih dari sekali.`);
    const value = doubleQuoted ?? singleQuoted ?? bare ?? '';
    params[key] = value;
    remainder = remainder.replace(match[0], ' ');
  }
  if (remainder.trim()) {
    throw new Error(`Parameter harus ditulis sebagai key=value. Bagian yang tidak terbaca: "${remainder.trim().slice(0, 80)}". Gunakan nama parameter persis seperti yang ditampilkan pada formulir GET dokumentasi.`);
  }
  if (Object.keys(params).length === 0) throw new Error('Belum ada parameter. Gunakan key=value sesuai formulir endpoint di dokumentasi.');
  return params;
}

function isImageBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const png = buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const gif = buffer.subarray(0, 3).toString() === 'GIF';
  const webp = buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
  return png || jpeg || gif || webp;
}

async function readBodyLimited(response) {
  const contentLength = Number(response.headers?.get?.('content-length') || 0);
  if (contentLength > MAX_CANVAS_IMAGE_BYTES) throw new Error('Gambar hasil melebihi batas 18 MiB.');
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > MAX_CANVAS_IMAGE_BYTES) throw new Error('Gambar hasil melebihi batas 18 MiB.');
  return buffer;
}

async function getErrorDetail(response) {
  try {
    const text = (await response.text()).trim();
    if (!text) return '';
    try {
      const json = JSON.parse(text);
      return String(json?.message || json?.error?.message || json?.error || text).slice(0, 240);
    } catch { return text.slice(0, 240); }
  } catch { return ''; }
}

function findImageUrl(payload) {
  const values = [
    payload?.url, payload?.imageUrl, payload?.image_url, payload?.image, payload?.result, payload?.output,
    payload?.result?.url, payload?.result?.imageUrl, payload?.result?.image_url, payload?.result?.image,
    payload?.data?.url, payload?.data?.imageUrl, payload?.data?.image_url, payload?.data?.image,
    payload?.result?.data?.url, payload?.data?.result?.url
  ];
  return values.find(value => typeof value === 'string' && (/^https?:\/\//i.test(value.trim()) || value.trim().startsWith('/')))?.trim() || '';
}

async function downloadImage(url, fetchImpl) {
  const resolved = new URL(url, DEFAULT_RIN_BASE_URL);
  if (!['http:', 'https:'].includes(resolved.protocol) || resolved.username || resolved.password) {
    throw new Error('Provider mengembalikan URL media yang tidak valid.');
  }
  const response = await fetchImpl(resolved.toString(), {
    headers: { Accept: 'image/*' },
    signal: AbortSignal.timeout(45000)
  });
  if (!response.ok) {
    const detail = await getErrorDetail(response);
    throw new Error(`Gagal mengambil gambar hasil (HTTP ${response.status})${detail ? `: ${detail}` : ''}`);
  }
  const buffer = await readBodyLimited(response);
  if (!isImageBuffer(buffer)) throw new Error('Tautan media dari provider tidak mengembalikan file gambar yang valid.');
  return buffer;
}

export async function requestRinCanvas(endpointName, parameters, options = {}) {
  const endpoint = RIN_CANVAS_ENDPOINTS[String(endpointName || '').toLowerCase()];
  if (!endpoint) throw new Error(`Endpoint Canvas tidak dikenal. Daftar yang terdokumentasi: ${Object.keys(RIN_CANVAS_ENDPOINTS).join(', ')}.`);
  if (endpoint.restricted === 'wallet') {
    const localCommand = endpointName === 'fakedana' ? '.fakedana' : '.fgopay';
    throw new Error(`Endpoint ${endpoint.path} menghasilkan tampilan saldo dompet digital palsu. Untuk menjaga agar gambar simulasi tidak disalahgunakan sebagai bukti saldo/pembayaran, rute eksternal ini tidak diaktifkan. Xeryuu sudah memiliki ${localCommand} untuk mockup lokal; beri label simulasi dan jangan gunakan sebagai bukti transaksi.`);
  }

  const params = parameters && typeof parameters === 'object' && !Array.isArray(parameters) ? parameters : {};
  if (Object.keys(params).length === 0) throw new Error(`Endpoint ${endpoint.path} mendokumentasikan ${endpoint.params} parameter. Gunakan nama parameter persis seperti formulir GET pada dokumentasi: key=value.`);
  if (Object.keys(params).length !== endpoint.params) {
    throw new Error(`Endpoint ${endpoint.path} membutuhkan tepat ${endpoint.params} parameter sesuai dokumentasi; yang diterima ${Object.keys(params).length}. Gunakan nama field dari formulir GET dan format key=value.`);
  }
  for (const [key, value] of Object.entries(params)) {
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(key)) throw new Error(`Nama parameter tidak valid: ${key}`);
    if (value === undefined || value === null || String(value).trim() === '') throw new Error(`Nilai parameter "${key}" kosong.`);
  }

  const base = String(options.baseUrl || process.env.RIN_API_BASE_URL || DEFAULT_RIN_BASE_URL).trim().replace(/\/+$/, '');
  let baseUrl;
  try { baseUrl = new URL(base); } catch { throw new Error('RIN_API_BASE_URL bukan URL yang valid.'); }
  if (!['http:', 'https:'].includes(baseUrl.protocol)) throw new Error('RIN_API_BASE_URL harus memakai HTTP/HTTPS.');
  const url = new URL(endpoint.path, `${baseUrl.origin}/`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('Fetch tidak tersedia di Node.js.');
  const response = await fetchImpl(url.toString(), {
    method: 'GET',
    headers: { Accept: 'image/*, application/json;q=0.9, text/plain;q=0.7', 'User-Agent': 'Xeryuu-MD/18.0' },
    signal: AbortSignal.timeout(options.timeoutMs || 60000)
  });
  if (!response.ok) {
    const detail = await getErrorDetail(response);
    throw new Error(`Rin Canvas ${endpoint.path} mengembalikan HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }

  const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();
  if (contentType.startsWith('image/')) {
    const buffer = await readBodyLimited(response);
    if (!isImageBuffer(buffer)) throw new Error(`${endpoint.path} mengaku mengirim gambar tetapi datanya tidak valid.`);
    return { buffer, endpoint: endpoint.path, provider: 'Rin API' };
  }

  const rawBuffer = await readBodyLimited(response);
  if (isImageBuffer(rawBuffer)) return { buffer: rawBuffer, endpoint: endpoint.path, provider: 'Rin API' };
  const raw = rawBuffer.toString('utf8').trim();
  let payload;
  try { payload = JSON.parse(raw); } catch { payload = null; }
  if (payload?.status === false || payload?.success === false) {
    throw new Error(`Rin Canvas ${endpoint.path}: ${String(payload?.message || payload?.error || 'API melaporkan status gagal').slice(0, 240)}`);
  }
  const imageUrl = findImageUrl(payload) || (/^https?:\/\//i.test(raw.trim()) ? raw.trim() : '');
  if (!imageUrl) {
    throw new Error(`Respons ${endpoint.path} bukan gambar dan tidak memuat URL media yang dikenali. Respons: ${String(raw || '').slice(0, 180)}`);
  }
  return { buffer: await downloadImage(imageUrl, fetchImpl), endpoint: endpoint.path, provider: 'Rin API' };
}

export default { RIN_CANVAS_ENDPOINTS, parseCanvasParameters, requestRinCanvas };
