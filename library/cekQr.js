// Fitur .cekqr — membaca QR Code dari foto lalu mengirim tautan/isinya.
//
// Alur:
//   • .cekqr            -> bot minta user mengirim foto yang berisi QR (sesi 5 menit)
//   • kirim foto        -> bot memeriksa QR di foto itu
//   • .cekqr (reply foto) atau foto dengan caption .cekqr -> langsung diperiksa
//
// Akurasi: decoder jsQR (pengecekan Reed-Solomon bawaan QR, jadi hasil hanya
// keluar kalau datanya valid) dijalankan berkali-kali pada banyak versi gambar
// (skala, kontras, CLAHE, sharpen, gamma, median, threshold, mirror, potongan/tile)
// sampai QR terbaca atau semua percobaan habis.

const TAG = '[CEKQR]';

const SESSION_TTL_MS = 5 * 60 * 1000;
const MAX_TRIES = 3;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_INPUT_PIXELS = 80_000_000;
const MAX_BASE_SIDE = 2400;
const MAX_TILE_BASE_SIDE = 4096;
const MAX_CODES = 5;
const SCAN_BUDGET_MS = 20_000;
const MAX_CONCURRENT_SCANS = 2;
const MAX_TEXT_SHOWN = 1500;
const MAX_LINK_SHOWN = 3000;

const IMAGE_NAME = /\.(jpe?g|png|webp|bmp|gif|tiff?|heic|heif|avif)$/i;

const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'rebrand.ly', 'shorturl.at',
  's.id', 'goo.gl', 'ow.ly', 'buff.ly', 'tiny.cc', 'bit.do', 'v.gd', 'lnkd.in',
  'rb.gy', 'clck.ru', 'linktr.ee', 'wa.me', 'shope.ee', 's.shopee.co.id', 'tokopedia.link'
]);

const BARE_DOMAIN_TLDS = new Set([
  'com', 'net', 'org', 'edu', 'gov', 'id', 'co', 'io', 'me', 'xyz', 'app', 'dev', 'link',
  'info', 'biz', 'site', 'online', 'shop', 'store', 'top', 'ly', 'gl', 'to', 'tv', 'cc',
  'us', 'uk', 'my', 'sg', 'ai', 'gg', 'ws', 'vip', 'club', 'cloud', 'page', 'tech'
]);

export class CekQrError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CekQrError';
  }
}

const sessions = new Map();
const sessionKey = (chat, sender) => `${chat}|${sender}`;

function pruneSessions() {
  const now = Date.now();
  for (const [key, session] of sessions) {
    if (!session.busy && now - session.touchedAt > SESSION_TTL_MS) sessions.delete(key);
  }
}

export function hasSession(chat, sender) {
  pruneSessions();
  return sessions.has(sessionKey(chat, sender));
}

export function clearSession(chat, sender) {
  return sessions.delete(sessionKey(chat, sender));
}

/* ------------------------------------------------------------------ */
/* Dependensi (dimuat saat dipakai supaya bot tidak gagal start)       */
/* ------------------------------------------------------------------ */

let depsPromise = null;

function pickFunction(...candidates) {
  for (const candidate of candidates) if (typeof candidate === 'function') return candidate;
  return null;
}

function loadDeps() {
  if (!depsPromise) {
    depsPromise = (async () => {
      let sharpMod;
      let qrMod;
      try {
        sharpMod = await import('sharp');
      } catch (error) {
        throw new Error(`Modul "sharp" tidak bisa dimuat: ${error?.message || error}`);
      }
      try {
        qrMod = await import('jsqr');
      } catch (error) {
        throw new Error(`Modul "jsqr" belum terpasang. Jalankan: npm install jsqr (${error?.message || error})`);
      }
      const sharp = pickFunction(sharpMod.default, sharpMod);
      // jsQR dibungkus UMD: tergantung loader, fungsinya ada di default atau default.default
      const jsQR = pickFunction(qrMod.default, qrMod.default?.default, qrMod.jsQR, qrMod);
      if (!sharp) throw new Error('Modul "sharp" tidak valid.');
      if (!jsQR) throw new Error('Modul "jsqr" tidak valid.');
      return { sharp, jsQR };
    })().catch(error => {
      depsPromise = null;
      throw error;
    });
  }
  return depsPromise;
}

/* ------------------------------------------------------------------ */
/* Decoder                                                             */
/* ------------------------------------------------------------------ */

const yieldLoop = () => new Promise(resolve => setImmediate(resolve));

let activeScans = 0;
const scanWaiters = [];
async function withScanSlot(task) {
  if (activeScans >= MAX_CONCURRENT_SCANS) await new Promise(resolve => scanWaiters.push(resolve));
  activeScans += 1;
  try {
    return await task();
  } finally {
    activeScans -= 1;
    scanWaiters.shift()?.();
  }
}

function bytesToText(bytes) {
  const buffer = Buffer.from(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return buffer.toString('latin1');
  }
}

function maskLocation(rgba, width, height, location) {
  const corners = [location?.topLeftCorner, location?.topRightCorner, location?.bottomRightCorner, location?.bottomLeftCorner]
    .filter(point => point && Number.isFinite(point.x) && Number.isFinite(point.y));
  if (corners.length < 3) return false;
  const xs = corners.map(point => point.x);
  const ys = corners.map(point => point.y);
  const padX = (Math.max(...xs) - Math.min(...xs)) * 0.12;
  const padY = (Math.max(...ys) - Math.min(...ys)) * 0.12;
  const x0 = Math.max(0, Math.floor(Math.min(...xs) - padX));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(...xs) + padX));
  const y0 = Math.max(0, Math.floor(Math.min(...ys) - padY));
  const y1 = Math.min(height - 1, Math.ceil(Math.max(...ys) + padY));
  if (x1 < x0 || y1 < y0) return false;
  for (let y = y0; y <= y1; y += 1) rgba.fill(255, (y * width + x0) * 4, (y * width + x1 + 1) * 4);
  return true;
}

// Satu gambar bisa berisi lebih dari satu QR: setelah satu terbaca, areanya ditutup putih lalu dipindai lagi.
function scanRgba(jsQR, rgba, width, height) {
  const found = [];
  for (let round = 0; round < MAX_CODES; round += 1) {
    const result = jsQR(rgba, width, height, { inversionAttempts: 'attemptBoth' });
    if (!result) break;
    const text = result.data || (result.binaryData?.length ? bytesToText(result.binaryData) : '');
    if (text) found.push({ text, binary: !result.data });
    if (!maskLocation(rgba, width, height, result.location)) break;
  }
  return found;
}

// jumlah kanal hasil sharp bisa 1 (abu-abu), 2, 3 atau 4 tergantung versi/filter, jadi diseragamkan ke RGBA di sini
async function toRgba(pipeline) {
  const { data, info } = await pipeline.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const pixels = width * height;
  if (!pixels || data.length < pixels * channels) throw new Error('Data piksel tidak lengkap.');
  if (channels === 4) return { rgba: new Uint8ClampedArray(data.buffer, data.byteOffset, pixels * 4).slice(), width, height };
  const rgba = new Uint8ClampedArray(pixels * 4);
  for (let i = 0; i < pixels; i += 1) {
    const out = i * 4;
    if (channels === 1 || channels === 2) {
      const gray = data[i * channels];
      rgba[out] = gray; rgba[out + 1] = gray; rgba[out + 2] = gray;
      rgba[out + 3] = channels === 2 ? data[i * 2 + 1] : 255;
    } else if (channels === 3) {
      rgba[out] = data[i * 3]; rgba[out + 1] = data[i * 3 + 1]; rgba[out + 2] = data[i * 3 + 2]; rgba[out + 3] = 255;
    } else {
      throw new Error(`Format piksel tak terduga (${channels} kanal).`);
    }
  }
  return { rgba, width, height };
}

async function prepareBase(sharp, buffer, background, maxSide = MAX_BASE_SIDE) {
  const { data, info } = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'none' })
    .rotate()
    .flatten({ background })
    .toColourspace('srgb')
    .removeAlpha()
    .resize({ width: maxSide, height: maxSide, fit: 'inside', withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
}

function planSides(longest) {
  const plan = [];
  const add = (side, kernel = 'lanczos3') => {
    const value = Math.round(side);
    if (value < 200) return;
    if (plan.some(item => item.kernel === kernel && Math.abs(item.side - value) < value * 0.08)) return;
    plan.push({ side: value, kernel });
  };
  if (longest < 500) {
    add(1000); add(1000, 'nearest'); add(1400); add(600);
  } else {
    add(Math.min(longest, 1600)); add(1000); add(640);
    if (longest < 1000) add(1400);
  }
  return plan;
}

async function renderVariant(sharp, base, { side, kernel = 'lanczos3', filter = 'plain', flop = false, region = null }) {
  let pipeline = sharp(base.data, { raw: { width: base.width, height: base.height, channels: base.channels } });
  let width = base.width;
  let height = base.height;
  if (region) {
    pipeline = pipeline.extract(region);
    width = region.width;
    height = region.height;
  }
  const scale = side / Math.max(width, height);
  if (Math.abs(scale - 1) > 0.01) {
    width = Math.max(32, Math.round(width * scale));
    height = Math.max(32, Math.round(height * scale));
    pipeline = pipeline.resize({ width, height, fit: 'fill', kernel });
  }
  // zona tenang putih di sekeliling: QR yang terpotong pas di tepi foto tetap bisa dikenali
  const pad = Math.max(16, Math.round(Math.max(width, height) * 0.08));
  pipeline = pipeline.extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff' });
  if (flop) pipeline = pipeline.flop();

  switch (filter) {
    case 'plain': break;
    case 'norm': pipeline = pipeline.grayscale().normalise(); break;
    case 'clahe': {
      const tileW = Math.max(16, Math.round((width + pad * 2) / 8));
      const tileH = Math.max(16, Math.round((height + pad * 2) / 8));
      pipeline = pipeline.grayscale().clahe({ width: tileW, height: tileH, maxSlope: 3 });
      break;
    }
    case 'sharpen': pipeline = pipeline.grayscale().normalise().sharpen({ sigma: 1.4 }); break;
    case 'gamma': pipeline = pipeline.grayscale().normalise().gamma(2.0); break;
    case 'median': pipeline = pipeline.grayscale().normalise().median(3); break;
    case 'thr': pipeline = pipeline.grayscale().normalise().threshold(128); break;
    default: break;
  }
  return toRgba(pipeline);
}

/**
 * Membaca semua QR dari buffer gambar.
 * @returns {{ codes: {text:string, binary:boolean}[], attempts: number, ms: number }}
 */
export async function decodeQrFromBuffer(buffer, { deps } = {}) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new CekQrError('Foto kosong atau tidak terbaca. Kirim ulang sebagai foto biasa.');
  const { sharp, jsQR } = deps || await loadDeps();
  const startedAt = Date.now();
  const deadline = startedAt + SCAN_BUDGET_MS;
  const codes = new Map();
  let attempts = 0;

  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'none' }).metadata();
  } catch {
    throw new CekQrError('File itu bukan gambar yang bisa dibaca. Kirim foto JPG/PNG/WEBP.');
  }
  if (!meta.width || !meta.height) throw new CekQrError('Ukuran gambar tidak terbaca. Kirim ulang fotonya.');

  let base;
  try {
    base = await prepareBase(sharp, buffer, '#ffffff');
  } catch (error) {
    if (/pixel limit|too large|exceeds/i.test(String(error?.message))) throw new CekQrError('Resolusi foto terlalu besar. Kirim foto yang lebih kecil.');
    throw new CekQrError('Foto tidak bisa diproses. Kirim ulang sebagai JPG/PNG.');
  }

  const record = found => {
    for (const item of found) if (item.text && !codes.has(item.text)) codes.set(item.text, item);
  };

  // true bila variannya jalan (bukan dilewati karena error pipeline)
  const attempt = async (sourceBase, spec) => {
    if (Date.now() > deadline) return false;
    try {
      const { rgba, width, height } = await renderVariant(sharp, sourceBase, spec);
      attempts += 1;
      record(scanRgba(jsQR, rgba, width, height));
    } catch (error) {
      if (!/clahe|extract|Bad extract|dimension|tile/i.test(String(error?.message))) console.warn(TAG, 'varian dilewati:', error?.message || error);
    }
    await yieldLoop();
    return true;
  };

  const longest = Math.max(base.width, base.height);
  const sides = planSides(longest);

  // QR kecil di foto besar: pindai potongan (tile) yang saling tumpang tindih,
  // diambil dari resolusi asli (maks 4096 px) supaya detail QR kecil tidak hilang
  let tileBasePromise = null;
  const getTileBase = () => {
    if (!tileBasePromise) {
      tileBasePromise = (async () => {
        if (Math.max(meta.width, meta.height) <= MAX_BASE_SIDE) return base;
        try { return await prepareBase(sharp, buffer, '#ffffff', MAX_TILE_BASE_SIDE); } catch { return base; }
      })();
    }
    return tileBasePromise;
  };
  const tilePass = async (grid, filters) => {
    if (longest < 1000) return;
    const source = await getTileBase();
    const overlap = 0.3;
    const tileW = Math.min(source.width, Math.ceil(source.width / (grid - (grid - 1) * overlap)));
    const tileH = Math.min(source.height, Math.ceil(source.height / (grid - (grid - 1) * overlap)));
    const stepX = (source.width - tileW) / (grid - 1);
    const stepY = (source.height - tileH) / (grid - 1);
    for (let row = 0; row < grid && !codes.size; row += 1) {
      for (let col = 0; col < grid && !codes.size; col += 1) {
        const left = Math.max(0, Math.round(col * stepX));
        const top = Math.max(0, Math.round(row * stepY));
        const region = { left, top, width: Math.min(tileW, source.width - left), height: Math.min(tileH, source.height - top) };
        if (region.width < 80 || region.height < 80) continue;
        const side = Math.min(1100, Math.max(700, Math.max(region.width, region.height) * 2));
        for (const filter of filters) {
          await attempt(source, { side, filter, region });
          if (codes.size) break;
        }
      }
    }
  };

  const filterPass = async filters => {
    for (const filter of filters) {
      for (const sideSpec of sides) {
        await attempt(base, { ...sideSpec, filter });
        if (codes.size) return;
      }
    }
  };

  await filterPass(['plain', 'norm']);
  if (!codes.size) { await tilePass(2, ['norm']); }
  if (!codes.size) { await tilePass(3, ['norm']); }
  if (!codes.size) await filterPass(['clahe', 'sharpen']);
  if (!codes.size) await filterPass(['gamma', 'median', 'thr']);

  // QR terbalik kiri-kanan (foto dari kamera depan/pantulan kaca)
  if (!codes.size) {
    for (const filter of ['plain', 'norm']) {
      await attempt(base, { ...sides[0], filter, flop: true });
      if (codes.size) break;
    }
  }

  // PNG transparan dengan QR putih: coba latar hitam
  if (!codes.size && meta.hasAlpha) {
    try {
      const dark = await prepareBase(sharp, buffer, '#000000');
      for (const filter of ['plain', 'norm']) {
        await attempt(dark, { ...sides[0], filter });
        if (codes.size) break;
      }
    } catch { /* abaikan */ }
  }

  if (!codes.size) await tilePass(3, ['plain']);

  return { codes: [...codes.values()], attempts, ms: Date.now() - startedAt };
}

export async function decodeQr(buffer) {
  return withScanSlot(() => decodeQrFromBuffer(buffer));
}

/* ------------------------------------------------------------------ */
/* Klasifikasi isi QR                                                  */
/* ------------------------------------------------------------------ */

function analyzeUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { return null; }
  if (!/^https?:$/.test(url.protocol)) return null;
  const host = url.hostname.toLowerCase();
  const warnings = [];
  if (url.protocol === 'http:') warnings.push('Tautan memakai http (tidak terenkripsi).');
  if (url.username || url.password) warnings.push('Ada nama pengguna/sandi di tautan, tujuan sebenarnya bisa berbeda dari yang terlihat.');
  if (host.split('.').some(part => part.startsWith('xn--'))) warnings.push('Domain memakai karakter khusus (punycode) dan bisa menyerupai situs lain.');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) warnings.push('Tujuannya berupa alamat IP, bukan nama domain.');
  if (SHORTENERS.has(host.replace(/^www\./, ''))) warnings.push('Ini tautan pendek, tujuan akhirnya baru terlihat setelah dibuka.');
  return { host, warnings };
}

function looksLikeBareDomain(text) {
  if (/\s/.test(text) || text.length > 2000) return false;
  const match = text.match(/^(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+([a-z]{2,24})(?::\d{2,5})?(?:[/?#]\S*)?$/i);
  if (!match) return false;
  if (/^www\./i.test(text) || /[/?#]/.test(text)) return true;
  return BARE_DOMAIN_TLDS.has(match[1].toLowerCase());
}

function parseWifi(text) {
  const body = text.slice(5);
  const field = name => {
    const match = body.match(new RegExp(`(?:^|;)${name}:((?:\\\\.|[^;\\\\])*)`, 'i'));
    return match ? match[1].replace(/\\(.)/g, '$1') : '';
  };
  return { ssid: field('S'), password: field('P'), security: field('T') || 'nopass', hidden: /^true$/i.test(field('H')) };
}

function parseEmvTlv(text) {
  const map = {};
  let index = 0;
  while (index + 4 <= text.length) {
    const tag = text.slice(index, index + 2);
    const length = Number(text.slice(index + 2, index + 4));
    if (!Number.isInteger(length) || index + 4 + length > text.length) break;
    map[tag] = text.slice(index + 4, index + 4 + length);
    index += 4 + length;
  }
  return map;
}

const clip = (text, max) => (text.length > max ? `${text.slice(0, max)}… (+${text.length - max} karakter)` : text);

/** @returns {{kind:string, label:string, link?:string, lines:string[], warnings:string[], note?:string}} */
export function classifyQr(rawText) {
  const text = String(rawText ?? '');
  const trimmed = text.trim();
  const out = { kind: 'text', label: 'Teks', lines: [], warnings: [] };

  // data biner (banyak karakter kontrol)
  const controlCount = (trimmed.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]/g) || []).length;
  if (trimmed && controlCount / trimmed.length > 0.2) {
    out.kind = 'binary';
    out.label = 'Data biner';
    out.lines.push(`Isi berupa data biner (${Buffer.byteLength(text, 'latin1')} byte), bukan teks atau tautan.`);
    return out;
  }

  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    const info = analyzeUrl(trimmed);
    if (info) {
      out.kind = 'link';
      out.label = 'Tautan';
      out.link = trimmed;
      out.host = info.host;
      out.warnings.push(...info.warnings);
      return out;
    }
  }

  if (/^000201/.test(trimmed) && /5802ID|ID\.CO\.QRIS|ID\.CO\./i.test(trimmed)) {
    const tlv = parseEmvTlv(trimmed);
    out.kind = 'qris';
    out.label = 'QRIS (pembayaran)';
    if (tlv['59']) out.lines.push(`🏪 Merchant: *${tlv['59']}*${tlv['60'] ? ` (${tlv['60']})` : ''}`);
    out.lines.push('QRIS tidak berisi tautan. Bayar lewat aplikasi bank atau e-wallet, bukan lewat link.');
    return out;
  }

  if (/^WIFI:/i.test(trimmed)) {
    const wifi = parseWifi(trimmed);
    out.kind = 'wifi';
    out.label = 'Wi-Fi';
    out.lines.push(`📶 Nama jaringan: *${wifi.ssid || '(kosong)'}*`);
    out.lines.push(`🔐 Keamanan: ${wifi.security}${wifi.hidden ? ' (tersembunyi)' : ''}`);
    if (wifi.password) out.lines.push(`🔑 Sandi: ${wifi.password}`);
    return out;
  }

  if (/^otpauth(-migration)?:\/\//i.test(trimmed)) {
    out.kind = 'otp';
    out.label = 'Kunci autentikator 2FA';
    out.lines.push('QR ini berisi kunci rahasia akun (2FA). Isinya sengaja tidak ditampilkan di chat.');
    out.warnings.push('Jangan bagikan foto QR ini ke siapa pun.');
    return out;
  }

  if (/^BEGIN:VCARD/i.test(trimmed)) {
    const name = trimmed.match(/^FN:(.+)$/im)?.[1]?.trim();
    const phones = [...trimmed.matchAll(/^TEL[^:]*:(.+)$/gim)].map(match => match[1].trim());
    const email = trimmed.match(/^EMAIL[^:]*:(.+)$/im)?.[1]?.trim();
    out.kind = 'vcard';
    out.label = 'Kontak (vCard)';
    if (name) out.lines.push(`👤 Nama: *${name}*`);
    for (const phone of phones.slice(0, 4)) out.lines.push(`📞 ${phone}`);
    if (email) out.lines.push(`✉️ ${email}`);
    if (!out.lines.length) out.lines.push(clip(trimmed, 600));
    return out;
  }

  const geo = trimmed.match(/^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);
  if (geo) {
    out.kind = 'geo';
    out.label = 'Lokasi';
    out.link = `https://maps.google.com/?q=${geo[1]},${geo[2]}`;
    out.lines.push(`📍 Koordinat: ${geo[1]}, ${geo[2]}`);
    out.note = 'Tautan peta dibuat dari koordinat di QR.';
    return out;
  }

  const scheme = trimmed.match(/^(tel|mailto|sms|smsto|mms|mmsto|market|intent|upi|bitcoin|ethereum|whatsapp|tg|ftp|sftp|spotify|zoommtg|skype|facetime):/i);
  if (scheme) {
    const names = { tel: 'Nomor telepon', mailto: 'Email', sms: 'SMS', smsto: 'SMS', mms: 'MMS', mmsto: 'MMS', market: 'Aplikasi Play Store', intent: 'Intent aplikasi Android', upi: 'Pembayaran UPI', bitcoin: 'Alamat Bitcoin', ethereum: 'Alamat Ethereum', whatsapp: 'WhatsApp', tg: 'Telegram', ftp: 'Tautan FTP', sftp: 'Tautan SFTP', spotify: 'Spotify', zoommtg: 'Rapat Zoom', skype: 'Skype', facetime: 'FaceTime' };
    out.kind = 'scheme';
    out.label = names[scheme[1].toLowerCase()] || 'Tautan khusus';
    out.lines.push(clip(trimmed, MAX_TEXT_SHOWN));
    if (/^(intent|market)$/i.test(scheme[1])) out.warnings.push('Tautan ini membuka/menginstal aplikasi di HP. Pastikan kamu percaya sumbernya.');
    return out;
  }

  if (looksLikeBareDomain(trimmed)) {
    const link = `https://${trimmed}`;
    const info = analyzeUrl(link);
    if (info) {
      out.kind = 'link';
      out.label = 'Tautan';
      out.link = link;
      out.host = info.host;
      out.warnings.push(...info.warnings);
      out.note = 'Isi QR tanpa awalan https://, jadi ditambahkan otomatis.';
      return out;
    }
  }

  const embedded = trimmed.match(/https?:\/\/[^\s<>"'`]+/i);
  out.lines.push(clip(trimmed || '(kosong)', MAX_TEXT_SHOWN));
  if (embedded) {
    const info = analyzeUrl(embedded[0]);
    if (info) {
      out.link = embedded[0];
      out.host = info.host;
      out.warnings.push(...info.warnings);
      out.note = 'Ada tautan di dalam teks QR.';
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Pesan balasan                                                       */
/* ------------------------------------------------------------------ */

function describeOne(info, index = null) {
  const head = index ? `*${index}.* ` : '';
  const lines = [];
  const icon = { link: '🔗', geo: '📍', qris: '💳', wifi: '📶', vcard: '👤', otp: '🔐', binary: '📦', scheme: '🔗', text: '📝' }[info.kind] || '📝';
  lines.push(`${head}${icon} *${info.label}*`);
  if (info.link) lines.push(clip(info.link, MAX_LINK_SHOWN));
  if (info.host) lines.push(`🌐 Domain: *${info.host}*`);
  for (const line of info.lines) lines.push(line);
  if (info.note) lines.push(`ℹ️ ${info.note}`);
  for (const warning of info.warnings) lines.push(`⚠️ ${warning}`);
  return lines.join('\n');
}

export function formatFound(codes) {
  const infos = codes.map(code => classifyQr(code.text));
  const hasLink = infos.some(info => info.link);
  const header = infos.length === 1 ? '✅ *QR ditemukan*' : `✅ *Ditemukan ${infos.length} QR*`;
  const body = infos.length === 1 ? describeOne(infos[0]) : infos.map((info, i) => describeOne(info, i + 1)).join('\n\n');
  const footer = hasLink ? '\n\n🛡️ Cek dulu domainnya sebelum dibuka. Jangan isi data pribadi, OTP, atau PIN di situs yang tidak kamu kenal.' : '';
  return `${header}\n\n${body}${footer}`;
}

export function formatNotFound({ prefix = '.', triesLeft = 0 } = {}) {
  const lines = [
    '❌ *QR tidak ditemukan* di foto itu.',
    '',
    'Coba lagi dengan:',
    '• Foto lebih dekat dan tegak lurus ke QR',
    '• Pastikan tidak blur, silau, atau terpotong',
    '• Kirim sebagai *Dokumen* supaya WhatsApp tidak mengompres foto'
  ];
  if (triesLeft > 0) {
    lines.push('', `Kirim foto lain (sisa ${triesLeft}x coba) atau ketik ${prefix}cekqr batal.`);
  } else {
    lines.push('', `Sesi selesai. Ketik ${prefix}cekqr untuk mulai lagi.`);
  }
  return lines.join('\n');
}

function promptText(prefix) {
  return [
    '📷 *Cek QR*',
    '',
    'Kirim *foto yang berisi QR* sekarang (berlaku 5 menit).',
    '',
    'Tips:',
    '• Kirim sebagai *Dokumen* supaya tidak terkompres',
    `• Atau reply foto QR dengan ${prefix}cekqr`,
    `• Batal: ${prefix}cekqr batal`
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Ambil gambar dari pesan                                             */
/* ------------------------------------------------------------------ */

function describeMedia(media) {
  const inner = media?.msg || media || {};
  const mime = String(inner?.mimetype || media?.mimetype || '');
  const mtype = String(media?.mtype || '');
  const fileName = String(inner?.fileName || '');
  const isSticker = /sticker/i.test(mtype);
  const isImage = !isSticker && (/^image\//i.test(mime) || /^imageMessage$/i.test(mtype) || (/document/i.test(mtype) && IMAGE_NAME.test(fileName)));
  return { inner, isImage, fileLength: Number(inner?.fileLength || media?.fileLength || 0) };
}

async function downloadFromMedia(conn, media) {
  const data = typeof media?.download === 'function' ? await media.download() : await conn.downloadMediaMessage(media);
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data || []);
  if (!buffer.length) throw new CekQrError('Foto kosong atau tidak terbaca. Kirim ulang sebagai foto biasa.');
  if (buffer.length > MAX_IMAGE_BYTES) throw new CekQrError('Foto terlalu besar. Maksimal 12 MB.');
  return buffer;
}

async function downloadFromStream(download, message, type) {
  if (Number(message?.fileLength || 0) > MAX_IMAGE_BYTES) throw new CekQrError('Foto terlalu besar. Maksimal 12 MB.');
  const stream = await download(message, type);
  const chunks = [];
  let total = 0;
  for await (const chunk of stream) {
    const piece = Buffer.from(chunk);
    total += piece.length;
    if (total > MAX_IMAGE_BYTES) throw new CekQrError('Foto terlalu besar. Maksimal 12 MB.');
    chunks.push(piece);
  }
  const buffer = Buffer.concat(chunks);
  if (!buffer.length) throw new CekQrError('Foto kosong atau tidak terbaca. Kirim ulang sebagai foto biasa.');
  return buffer;
}

/* ------------------------------------------------------------------ */
/* Proses pemeriksaan                                                  */
/* ------------------------------------------------------------------ */

async function runCheck({ conn, m, reply, prefix, buffer, session }) {
  try {
    conn?.sendMessage?.(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {});
  } catch { /* abaikan */ }

  let result;
  try {
    result = await decodeQr(buffer);
  } catch (error) {
    if (error instanceof CekQrError) {
      await reply(`❌ ${error.message}`);
      return { done: false };
    }
    throw error;
  }

  if (result.codes.length) {
    console.log(TAG, `QR terbaca: ${result.codes.length} kode, ${result.attempts} percobaan, ${result.ms}ms`);
    await reply(formatFound(result.codes));
    return { done: true };
  }

  console.log(TAG, `QR tidak ditemukan setelah ${result.attempts} percobaan, ${result.ms}ms`);
  const triesLeft = session ? Math.max(0, MAX_TRIES - session.tries) : 0;
  await reply(formatNotFound({ prefix, triesLeft }));
  return { done: !triesLeft };
}

/* ------------------------------------------------------------------ */
/* Handler command & media lanjutan                                    */
/* ------------------------------------------------------------------ */

export async function handleCommand(ctx) {
  const { conn, m } = ctx;
  const prefix = ctx.prefix || '.';
  const reply = ctx.replyV1 || ctx.reply;
  const key = sessionKey(m.chat, m.sender);
  const first = String((Array.isArray(ctx.args) ? ctx.args[0] : '') || '').trim().toLowerCase();

  if (['batal', 'cancel', 'stop'].includes(first)) {
    const had = sessions.delete(key);
    await reply(had ? '✅ Sesi cek QR dibatalkan.' : 'ℹ️ Tidak ada sesi cek QR yang sedang berjalan.');
    return true;
  }

  const quoted = m.quoted || null;
  const target = quoted || m;
  const media = describeMedia(target);

  if (media.isImage) {
    if (media.fileLength > MAX_IMAGE_BYTES) {
      await reply('❌ Foto terlalu besar. Maksimal 12 MB.');
      return true;
    }
    await loadDeps(); // kalau modul belum terpasang: lempar error (kuota dikembalikan oleh loader)
    let buffer;
    try {
      buffer = await downloadFromMedia(conn, target);
    } catch (error) {
      if (error instanceof CekQrError) { await reply(`❌ ${error.message}`); return true; }
      throw error;
    }
    sessions.delete(key);
    await runCheck({ conn, m, reply, prefix, buffer, session: null });
    return true;
  }

  if (quoted) {
    await reply('❌ Pesan yang kamu reply bukan foto. Reply *foto* yang berisi QR, atau ketik hanya ' + `${prefix}cekqr lalu kirim fotonya.`);
    return true;
  }

  await loadDeps();
  sessions.set(key, { prefix, tries: 0, busy: false, touchedAt: Date.now() });
  await reply(promptText(prefix));
  return true;
}

export async function handleMedia({ conn, m, content, download, reply }) {
  const key = sessionKey(m.chat, m.sender);
  pruneSessions();
  const session = sessions.get(key);
  if (!session) return false;

  let message = content?.imageMessage || m.msg?.imageMessage || null;
  let type = 'image';
  if (!message) {
    const doc = content?.documentMessage || m.msg?.documentMessage;
    if (doc && (/^image\//i.test(String(doc.mimetype || '')) || IMAGE_NAME.test(String(doc.fileName || '')))) {
      message = doc;
      type = 'document';
    }
  }
  if (!message) return false;

  if (session.busy) {
    await reply('⏳ Foto sebelumnya masih diperiksa, tunggu sebentar ya.');
    return true;
  }

  session.busy = true;
  session.touchedAt = Date.now();
  try {
    let buffer;
    try {
      buffer = await downloadFromStream(download, message, type);
    } catch (error) {
      if (error instanceof CekQrError) { await reply(`❌ ${error.message}`); return true; }
      throw error;
    }
    session.tries += 1;
    const outcome = await runCheck({ conn, m, reply, prefix: session.prefix, buffer, session });
    if (outcome.done) sessions.delete(key);
  } finally {
    session.busy = false;
    session.touchedAt = Date.now();
  }
  return true;
}

export const __test = { sessions, planSides, classifyQr, formatFound, formatNotFound, scanRgba, maskLocation, pickFunction, SESSION_TTL_MS, MAX_TRIES };

export default { handleCommand, handleMedia, hasSession, clearSession, decodeQr, decodeQrFromBuffer, classifyQr, formatFound, formatNotFound };
