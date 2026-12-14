// Kartu .ping: gambar "System Monitor" + caption "SERVER - INFORMATION" + status respon bot.
//
// Status respon bot (CEPAT / NORMAL / LAMBAT) dihitung dari:
//   respon bot = latency WhatsApp (round-trip ke server WA) + jeda antrean bot (pesan tiba -> command mulai diproses)
// lalu dinaikkan satu tingkat bila mesin sedang terbebani (event loop macet / CPU / RAM tinggi).
// Ubah ambang batas di PING_THRESHOLDS kalau terasa kurang pas untuk server kamu.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.join(HERE, '..', 'assets', 'fonts');

export const PING_THRESHOLDS = Object.freeze({
  cepatMs: 700,      // respon <= 700 ms  -> CEPAT
  normalMs: 1800,    // respon <= 1800 ms -> NORMAL, selebihnya LAMBAT
  lagBusyMs: 250,    // event loop telat >= 250 ms -> dianggap terbebani
  cpuBusyPct: 90,
  memBusyPct: 92
});

const STATUS = Object.freeze({
  cepat: { key: 'cepat', label: 'CEPAT', text: 'Cepat', emoji: '🟢', color: '#86EE86' },
  normal: { key: 'normal', label: 'NORMAL', text: 'Normal', emoji: '🟡', color: '#FFDF5E' },
  lambat: { key: 'lambat', label: 'LAMBAT', text: 'Lambat', emoji: '🔴', color: '#FF7A7A' }
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const num = value => (Number.isFinite(Number(value)) ? Number(value) : 0);

// ---------------------------------------------------------------------------
// Status respon
// ---------------------------------------------------------------------------

export function classifyResponse({ responseMs = 0, lagMs = 0, cpuPct = 0, memPct = 0 } = {}, thresholds = PING_THRESHOLDS) {
  let level = responseMs <= thresholds.cepatMs ? 0 : responseMs <= thresholds.normalMs ? 1 : 2;
  const busy = lagMs >= thresholds.lagBusyMs || cpuPct >= thresholds.cpuBusyPct || memPct >= thresholds.memBusyPct;
  if (busy && level < 2) level += 1;
  const status = [STATUS.cepat, STATUS.normal, STATUS.lambat][level];
  return { ...status, busy };
}

// ---------------------------------------------------------------------------
// Format
// ---------------------------------------------------------------------------

export function formatBytes(bytes) {
  const value = num(bytes);
  if (value >= 1024 ** 4) return `${(value / 1024 ** 4).toFixed(2)} TB`;
  if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(2)} GB`;
  if (value >= 1024 ** 2) return `${(value / 1024 ** 2).toFixed(2)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(2)} KB`;
  return `${Math.round(value)} B`;
}

export function formatDuration(totalSeconds) {
  let seconds = Math.max(0, Math.floor(num(totalSeconds)));
  const d = Math.floor(seconds / 86400); seconds -= d * 86400;
  const h = Math.floor(seconds / 3600); seconds -= h * 3600;
  const m = Math.floor(seconds / 60); seconds -= m * 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${seconds}s`;
  if (m > 0) return `${m}m ${seconds}s`;
  return `${seconds}s`;
}

const flagEmoji = code => /^[A-Za-z]{2}$/.test(code || '')
  ? String.fromCodePoint(...[...code.toUpperCase()].map(char => 127397 + char.charCodeAt(0)))
  : '📍';

// ---------------------------------------------------------------------------
// Pengumpulan data sistem
// ---------------------------------------------------------------------------

const readText = file => { try { return fs.readFileSync(file, 'utf8').trim(); } catch { return ''; } };
const readNumber = file => { const value = readText(file); return /^\d+$/.test(value) ? Number(value) : 0; };

function cpuTimes() {
  let idle = 0;
  let total = 0;
  for (const cpu of os.cpus()) {
    for (const key of Object.keys(cpu.times)) total += cpu.times[key];
    idle += cpu.times.idle;
  }
  return { idle, total };
}

async function sampleCpuPercent(windowMs = 250) {
  const a = cpuTimes();
  await sleep(windowMs);
  const b = cpuTimes();
  const total = b.total - a.total;
  return total > 0 ? clamp(100 * (1 - (b.idle - a.idle) / total), 0, 100) : 0;
}

async function sampleLagMs() {
  let worst = 0;
  for (let i = 0; i < 3; i += 1) {
    const started = process.hrtime.bigint();
    await new Promise(resolve => setImmediate(resolve));
    worst = Math.max(worst, Number(process.hrtime.bigint() - started) / 1e6);
    if (i < 2) await sleep(25);
  }
  return worst;
}

function readMemory() {
  const meminfo = readText('/proc/meminfo');
  const field = name => { const hit = meminfo.match(new RegExp(`^${name}:\\s+(\\d+) kB`, 'm')); return hit ? Number(hit[1]) * 1024 : 0; };
  let total = field('MemTotal') || os.totalmem();
  let available = field('MemAvailable') || os.freemem();
  let used = total - available;

  // Di container (panel/Docker) batas RAM sebenarnya ada di cgroup, bukan di /proc/meminfo.
  const limit = readNumber('/sys/fs/cgroup/memory.max') || readNumber('/sys/fs/cgroup/memory/memory.limit_in_bytes');
  if (limit && limit < total) {
    const current = readNumber('/sys/fs/cgroup/memory.current') || readNumber('/sys/fs/cgroup/memory/memory.usage_in_bytes');
    if (current) { total = limit; used = Math.min(current, limit); }
  }
  return { total, used, free: Math.max(0, total - used), pct: total ? clamp((used / total) * 100, 0, 100) : 0 };
}

async function readDisk() {
  try {
    const stat = await fsp.statfs(process.cwd());
    const total = Number(stat.blocks) * Number(stat.bsize);
    const free = Number(stat.bavail) * Number(stat.bsize);
    const used = Math.max(0, total - Number(stat.bfree) * Number(stat.bsize));
    return { total, used, free, pct: total ? clamp((used / total) * 100, 0, 100) : 0 };
  } catch {
    return { total: 0, used: 0, free: 0, pct: 0 };
  }
}

function readNetwork() {
  try {
    const lines = fs.readFileSync('/proc/net/dev', 'utf8').split('\n').slice(2);
    let best = null;
    for (const line of lines) {
      const [rawName, rest] = line.split(':');
      const name = String(rawName || '').trim();
      if (!name || name === 'lo' || /^(docker|br-|veth|virbr|tun|tap)/.test(name) || !rest) continue;
      const cols = rest.trim().split(/\s+/).map(Number);
      const rx = cols[0] || 0;
      const tx = cols[8] || 0;
      if (!best || rx + tx > best.rx + best.tx) best = { iface: name, rx, tx };
    }
    if (best) return best;
  } catch {}
  return { iface: '-', rx: 0, tx: 0 };
}

function readMachineName() {
  const vendor = readText('/sys/devices/virtual/dmi/id/sys_vendor');
  const product = readText('/sys/devices/virtual/dmi/id/product_name');
  if (!product && !vendor) return 'Server';
  if (!vendor || product.toLowerCase().includes(vendor.toLowerCase())) return product || vendor;
  return `${vendor} ${product}`;
}

function readOsName() {
  const pretty = readText('/etc/os-release').match(/^PRETTY_NAME="?([^"\n]+)"?/m);
  return pretty ? pretty[1] : `${os.type()} ${os.release()}`;
}

function readGpu() {
  try {
    const dir = '/proc/driver/nvidia/gpus';
    const first = fs.readdirSync(dir)[0];
    if (first) {
      const model = readText(path.join(dir, first, 'information')).match(/^Model:\s*(.+)$/m);
      return model ? model[1].trim() : 'NVIDIA GPU';
    }
  } catch {}
  return 'Tidak ada GPU';
}

function readClock(model) {
  const fromModel = String(model).match(/@\s*([\d.]+)\s*GHz/i);
  if (fromModel) return `${Number(fromModel[1]).toFixed(2)} GHz`;
  const maxKhz = readNumber('/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq');
  const mhz = maxKhz ? maxKhz / 1000 : num(os.cpus()[0]?.speed);
  return mhz ? `${(mhz / 1000).toFixed(2)} GHz` : '-';
}

// Lokasi & ISP dari IP publik server. Di-cache 6 jam; gagal -> tampil "-" dan dicoba lagi 10 menit kemudian.
const GEO_TTL_MS = 6 * 60 * 60 * 1000;
const GEO_RETRY_MS = 10 * 60 * 1000;
const EMPTY_GEO = Object.freeze({ country: '-', countryCode: '', region: '', city: '', isp: '-' });
let geoValue = null;
let geoAt = 0;
let geoFailedAt = 0;
let geoInflight = null;

function getGeo() {
  const now = Date.now();
  if (geoValue && now - geoAt < GEO_TTL_MS) return Promise.resolve(geoValue);
  if (!geoValue && geoFailedAt && now - geoFailedAt < GEO_RETRY_MS) return Promise.resolve(EMPTY_GEO);
  if (geoInflight) return geoInflight;
  geoInflight = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch('http://ip-api.com/json/?fields=status,country,countryCode,regionName,city,isp', { signal: controller.signal });
      const data = await response.json();
      if (data?.status !== 'success') throw new Error('geo gagal');
      geoValue = { country: data.country || '-', countryCode: data.countryCode || '', region: data.regionName || '', city: data.city || '', isp: data.isp || '-' };
      geoAt = Date.now();
      geoFailedAt = 0;
    } catch {
      geoFailedAt = Date.now();
    } finally {
      clearTimeout(timer);
      geoInflight = null;
    }
    return geoValue || EMPTY_GEO;
  })();
  return geoInflight;
}

// Panggil saat bot start supaya ping pertama tidak menunggu lookup lokasi.
export function warmUpPingGeo() { void getGeo().catch(() => {}); }

const geoQuick = async () => Promise.race([getGeo(), sleep(800).then(() => geoValue || EMPTY_GEO)]);

function locationText(geo) {
  if (!geo || geo.country === '-') return '-';
  const parts = [geo.city, geo.region].filter((part, index, list) => part && list.indexOf(part) === index);
  return parts.length ? `${geo.country} (${parts.join(', ')})` : geo.country;
}

// Snapshot sistem dipakai bersama kalau banyak orang mengetik .ping hampir bersamaan.
const SNAPSHOT_TTL_MS = 3000;
let snapshotCache = null;
let snapshotInflight = null;

async function systemSnapshot() {
  if (snapshotCache && Date.now() - snapshotCache.at < SNAPSHOT_TTL_MS) return snapshotCache.value;
  if (snapshotInflight) return snapshotInflight;
  snapshotInflight = (async () => {
    const [cpuPct, lagMs, disk, geo] = await Promise.all([sampleCpuPercent(), sampleLagMs(), readDisk(), geoQuick()]);
    const cpus = os.cpus();
    const model = String(cpus[0]?.model || 'Unknown CPU').replace(/\s+/g, ' ').trim();
    const value = {
      cpuPct, lagMs, disk, geo,
      mem: readMemory(),
      net: readNetwork(),
      cores: typeof os.availableParallelism === 'function' ? os.availableParallelism() : cpus.length,
      cpuModel: model,
      clock: readClock(model),
      machine: readMachineName(),
      hostname: os.hostname(),
      platform: `${os.platform()} (${os.arch()})`,
      osName: readOsName(),
      kernel: os.release(),
      gpu: readGpu(),
      serverUptime: os.uptime(),
      node: process.version
    };
    snapshotCache = { at: Date.now(), value };
    return value;
  })().finally(() => { snapshotInflight = null; });
  return snapshotInflight;
}

// Round-trip sungguhan ke server WhatsApp (sama seperti ping keepalive Baileys), akurat sampai milidetik.
async function measureWaRoundTrip(conn, timeoutMs = 3500) {
  if (typeof conn?.query !== 'function') return null;
  const started = performance.now();
  let timer;
  try {
    await Promise.race([
      conn.query({ tag: 'iq', attrs: { to: '@s.whatsapp.net', type: 'get', xmlns: 'w:p' }, content: [{ tag: 'ping', attrs: {} }] }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), timeoutMs); })
    ]);
    return Math.max(1, Math.round(performance.now() - started));
  } catch (error) {
    // Tidak ada balasan dalam batas waktu = koneksi ke WhatsApp sangat lambat; dilaporkan apa adanya (jadi LAMBAT).
    return error?.message === 'timeout' ? timeoutMs : null;
  } finally {
    clearTimeout(timer);
  }
}

// Cadangan kalau round-trip gagal: selisih jam pesan (WhatsApp hanya menyimpan detik, jadi kurang presisi).
function deliveryDelayMs(m) {
  const raw = m?.messageTimestamp ?? m?.timestamp ?? m?.msg?.messageTimestamp;
  const seconds = Number(raw && typeof raw === 'object' ? (raw.low !== undefined ? raw.low : raw.toNumber?.()) : raw);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  return clamp(Date.now() - seconds * 1000, 0, 60000);
}

export async function collectPingData({ conn, m, startedAt = Date.now() } = {}) {
  const arrivalKey = `${m?.chat || m?.key?.remoteJid || ''}:${m?.key?.id || ''}`;
  const arrivedAt = globalThis.__xeryuuArrival?.get(arrivalKey);
  const queueMs = arrivedAt ? clamp(startedAt - arrivedAt, 0, 600000) : 0;

  const [snap, waRtt] = await Promise.all([systemSnapshot(), measureWaRoundTrip(conn)]);
  const latencyMs = waRtt ?? deliveryDelayMs(m) ?? 0;
  const responseMs = latencyMs + queueMs;
  const status = classifyResponse({ responseMs, lagMs: snap.lagMs, cpuPct: snap.cpuPct, memPct: snap.mem.pct });

  return {
    ...snap,
    latencyMs, queueMs, responseMs, status,
    latencySource: waRtt != null ? 'wa' : 'pesan',
    botName: String(global.botname || 'Xeryuu-MD'),
    botUptime: process.uptime(),
    location: locationText(snap.geo),
    flag: flagEmoji(snap.geo.countryCode),
    generatedAt: new Date()
  };
}

// ---------------------------------------------------------------------------
// Caption
// ---------------------------------------------------------------------------

export function buildPingCaption(d) {
  const lines = [
    '⚙️ *SERVER - INFORMATION* 🤖',
    '',
    `📟 *VPS (${d.machine})*`,
    `🧠 *Chipset:* ${d.cpuModel}`,
    `📍 *Lokasi:* ${d.flag} ${d.location}`,
    `🔩 *CPU:* ${d.cores} Core @ ${d.clock}`,
    `🎮 *GPU:* ${d.gpu}`,
    `📡 *Latency:* ${d.latencyMs}ms`,
    `🚦 *Status Respon:* ${d.status.emoji} ${d.status.text}${d.status.busy ? ' (server sedang sibuk)' : ''}`,
    `⏱️ *Respon Bot:* ${d.responseMs}ms${d.queueMs ? ` (antrean ${d.queueMs}ms)` : ''}`,
    `⏰ *Uptime:* ${formatDuration(d.serverUptime)}`,
    `🤖 *Runtime Bot:* ${formatDuration(d.botUptime)}`,
    `💻 *CPU Load:* ${d.cpuPct.toFixed(1)}%`,
    `🧮 *RAM:* ${formatBytes(d.mem.used)} / ${formatBytes(d.mem.total)}`,
    `💿 *Disk:* ${formatBytes(d.disk.used)} / ${formatBytes(d.disk.total)}`
  ];
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Render kartu (canvas)
// ---------------------------------------------------------------------------

let canvasApi = null;
let fontsReady = false;

async function loadCanvas() {
  if (canvasApi) return canvasApi;
  try { canvasApi = await import('@napi-rs/canvas'); }
  catch { canvasApi = await import('canvas'); }
  if (!fontsReady && canvasApi.GlobalFonts?.registerFromPath) {
    for (const [file, family] of [
      ['Roboto-Black.ttf', 'XPBlack'], ['Roboto-Bold.ttf', 'XPBold'], ['Roboto-Medium.ttf', 'XPMedium'],
      // Font cadangan supaya huruf unik (𝗯𝗼𝗹𝗱, 𝓼𝓬𝓻𝓲𝓹𝓽, ꜱᴍᴀʟʟ ᴄᴀᴘꜱ, 桜, simbol) & emoji berwarna tidak jadi kotak.
      ['NotoColorEmoji.ttf', 'XPEmoji'], ['DejaVuSans.ttf', 'XPDejaVu'], ['FreeSans.ttf', 'XPSans'],
      ['FreeSerif.ttf', 'XPSerif'], ['DejaVuMathTeXGyre.ttf', 'XPMath'],
      ['unifont.otf', 'XPUnifont'], ['unifont_upper.otf', 'XPUnifontUp']
    ]) {
      const file_path = path.join(FONT_DIR, file);
      if (!fs.existsSync(file_path)) continue;
      try { canvasApi.GlobalFonts.registerFromPath(file_path, family); } catch {}
    }
    fontsReady = true;
  }
  return canvasApi;
}

const INK = '#111111';
const PAPER = '#FFF7E1';
const WHITE = '#FFFFFF';
const PINK = '#FF9ECD';
const BLUE = '#8FDBFF';
const GREEN = '#86EE86';
const YELLOW = '#FFDF5E';

// Urutan penting: emoji sebelum DejaVu (supaya emoji & bendera berwarna), Unifont paling akhir sebagai jaring pengaman.
const FALLBACK_FONTS = 'XPEmoji, XPDejaVu, XPSans, XPSerif, XPMath, XPUnifont, XPUnifontUp';
const font = (family, size) => `${size}px ${family}, ${FALLBACK_FONTS}, "Segoe UI", "DejaVu Sans", Arial, sans-serif`;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function box(ctx, x, y, w, h, { fill = WHITE, radius = 16, shadow = 7, stroke = 4 } = {}) {
  if (shadow) { ctx.fillStyle = INK; roundRect(ctx, x + shadow, y + shadow, w, h, radius); ctx.fill(); }
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, radius); ctx.fill();
  ctx.lineWidth = stroke; ctx.strokeStyle = INK; roundRect(ctx, x, y, w, h, radius); ctx.stroke();
}

function fit(ctx, text, maxWidth) {
  let value = String(text ?? '-');
  if (ctx.measureText(value).width <= maxWidth) return value;
  while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) value = value.slice(0, -1);
  return `${value}…`;
}

function text(ctx, value, x, y, { family = 'XPBold', size = 20, color = INK, align = 'left', maxWidth, shrink } = {}) {
  let fontSize = size;
  ctx.font = font(family, fontSize);
  // Kecilkan huruf dulu (sampai batas `shrink`) sebelum terpaksa memotong dengan "…".
  while (maxWidth && shrink && fontSize > shrink && ctx.measureText(String(value)).width > maxWidth) {
    fontSize -= 1;
    ctx.font = font(family, fontSize);
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(maxWidth ? fit(ctx, value, maxWidth) : String(value), x, y);
}

function titledCard(ctx, x, y, w, h, title, color) {
  box(ctx, x, y, w, h);
  ctx.save();
  roundRect(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = color; ctx.fillRect(x, y, w, 50);
  ctx.restore();
  ctx.fillStyle = INK; ctx.fillRect(x, y + 50, w, 4);
  ctx.lineWidth = 4; ctx.strokeStyle = INK; roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, title, x + 18, y + 34, { family: 'XPBlack', size: 22 });
}

function donut(ctx, cx, cy, radius, pct, color) {
  const start = -Math.PI / 2;
  ctx.lineCap = 'butt';
  ctx.lineWidth = 22; ctx.strokeStyle = '#EDE6D2';
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
  if (pct > 0) {
    ctx.strokeStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, radius, start, start + (Math.PI * 2 * clamp(pct, 0, 100)) / 100); ctx.stroke();
  }
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.arc(cx, cy, radius + 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, radius - 11, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${Math.round(pct)}%`, cx, cy + 12, { family: 'XPBlack', size: 34, align: 'center' });
}

function bar(ctx, x, y, w, pct, color) {
  ctx.fillStyle = WHITE; roundRect(ctx, x, y, w, 24, 12); ctx.fill();
  const filled = Math.max(pct > 0 ? 14 : 0, (w * clamp(pct, 0, 100)) / 100);
  if (filled > 0) { ctx.save(); roundRect(ctx, x, y, w, 24, 12); ctx.clip(); ctx.fillStyle = color; ctx.fillRect(x, y, filled, 24); ctx.restore(); }
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; roundRect(ctx, x, y, w, 24, 12); ctx.stroke();
}

export async function renderPingCard(d) {
  const { createCanvas } = await loadCanvas();
  const W = 1200;
  const H = 1062;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const M = 48;

  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(17,17,17,0.07)';
  for (let gx = 20; gx < W; gx += 28) for (let gy = 20; gy < H; gy += 28) { ctx.beginPath(); ctx.arc(gx, gy, 1.6, 0, Math.PI * 2); ctx.fill(); }

  // Header
  text(ctx, `SERVER STATUS / VPS (${d.machine})`.toUpperCase(), M, 62, { family: 'XPMedium', size: 17, maxWidth: 700 });
  text(ctx, `${d.botName.toUpperCase()} SYSTEM MONITOR`, M, 124, { family: 'XPBlack', size: 50, maxWidth: 740 });
  box(ctx, W - M - 330, 40, 330, 62, { fill: d.status.color, radius: 14, shadow: 6 });
  text(ctx, `LATENCY ${d.latencyMs}ms`, W - M - 165, 82, { family: 'XPBlack', size: 28, align: 'center' });
  box(ctx, W - M - 330, 114, 330, 44, { fill: WHITE, radius: 12, shadow: 5 });
  text(ctx, `RESPON BOT: ${d.status.label}`, W - M - 165, 144, { family: 'XPBlack', size: 21, align: 'center' });

  // Baris 1: 4 kartu
  const cardW = (W - M * 2 - 24 * 3) / 4;
  const row1 = 188;
  const row1H = 296;
  const cardX = i => M + i * (cardW + 24);
  const donutY = row1 + 54 + 96;

  titledCard(ctx, cardX(0), row1, cardW, row1H, 'CPU USAGE', PINK);
  donut(ctx, cardX(0) + cardW / 2, donutY, 62, d.cpuPct, PINK);
  text(ctx, `${d.cores} Cores @ ${d.clock}`, cardX(0) + cardW / 2, row1 + 238, { size: 19, align: 'center', maxWidth: cardW - 24 });
  text(ctx, d.cpuModel, cardX(0) + cardW / 2, row1 + 266, { family: 'XPMedium', size: 14, shrink: 10, align: 'center', maxWidth: cardW - 24 });

  titledCard(ctx, cardX(1), row1, cardW, row1H, 'MEMORY', BLUE);
  donut(ctx, cardX(1) + cardW / 2, donutY, 62, d.mem.pct, BLUE);
  text(ctx, `${formatBytes(d.mem.used)} Used`, cardX(1) + cardW / 2, row1 + 238, { size: 19, align: 'center' });
  text(ctx, `${formatBytes(d.mem.free)} Free / ${formatBytes(d.mem.total)}`, cardX(1) + cardW / 2, row1 + 266, { family: 'XPMedium', size: 15, align: 'center', maxWidth: cardW - 24 });

  titledCard(ctx, cardX(2), row1, cardW, row1H, 'STORAGE', GREEN);
  donut(ctx, cardX(2) + cardW / 2, donutY, 62, d.disk.pct, GREEN);
  text(ctx, `${formatBytes(d.disk.used)} Used`, cardX(2) + cardW / 2, row1 + 238, { size: 19, align: 'center' });
  text(ctx, `${formatBytes(d.disk.free)} Free / ${formatBytes(d.disk.total)}`, cardX(2) + cardW / 2, row1 + 266, { family: 'XPMedium', size: 15, align: 'center', maxWidth: cardW - 24 });

  titledCard(ctx, cardX(3), row1, cardW, row1H, 'NETWORK', YELLOW);
  text(ctx, `Interface: ${d.net.iface}`, cardX(3) + 18, row1 + 86, { family: 'XPMedium', size: 16, maxWidth: cardW - 36 });
  box(ctx, cardX(3) + 16, row1 + 102, cardW - 40, 76, { fill: YELLOW, radius: 12, shadow: 5, stroke: 3.5 });
  text(ctx, 'RX (DOWNLOAD)', cardX(3) + 30, row1 + 128, { family: 'XPBlack', size: 14 });
  text(ctx, formatBytes(d.net.rx), cardX(3) + 30, row1 + 164, { family: 'XPBlack', size: 28, maxWidth: cardW - 68 });
  box(ctx, cardX(3) + 16, row1 + 196, cardW - 40, 76, { fill: PINK, radius: 12, shadow: 5, stroke: 3.5 });
  text(ctx, 'TX (UPLOAD)', cardX(3) + 30, row1 + 222, { family: 'XPBlack', size: 14 });
  text(ctx, formatBytes(d.net.tx), cardX(3) + 30, row1 + 258, { family: 'XPBlack', size: 28, maxWidth: cardW - 68 });

  // Baris 2: 5 kotak info
  const row2 = 512;
  const gap2 = 20;
  const w2 = (W - M * 2 - gap2 * 4) / 5;
  [
    ['HOSTNAME', d.hostname, PINK],
    ['PLATFORM', d.platform, BLUE],
    ['BOT UPTIME', formatDuration(d.botUptime), GREEN],
    ['SERVER UPTIME', formatDuration(d.serverUptime), GREEN],
    ['NODE.JS', d.node, YELLOW]
  ].forEach(([label, value, color], i) => {
    const x = M + i * (w2 + gap2);
    box(ctx, x, row2, w2, 92, { fill: color, radius: 14, shadow: 6, stroke: 3.5 });
    text(ctx, label, x + 16, row2 + 30, { family: 'XPBlack', size: 14 });
    ctx.font = font('XPBlack', 25);
    if (ctx.measureText(String(value)).width <= w2 - 32) {
      text(ctx, value, x + 16, row2 + 68, { family: 'XPBlack', size: 25 });
    } else {
      // Nilai panjang (mis. hostname berbentuk UUID): pecah jadi dua baris, jangan dipotong/dikecilkan.
      const str = String(value);
      const mid = Math.floor(str.length / 2);
      const dash = [...str].map((c, k) => (c === '-' || c === '.' ? k : -1)).filter(k => k >= 0).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
      const cut = dash !== undefined && Math.abs(dash - mid) <= mid / 2 ? dash + 1 : mid;
      text(ctx, str.slice(0, cut), x + 16, row2 + 58, { family: 'XPBlack', size: 18, shrink: 12, maxWidth: w2 - 32 });
      text(ctx, str.slice(cut), x + 16, row2 + 80, { family: 'XPBlack', size: 18, shrink: 12, maxWidth: w2 - 32 });
    }
  });

  // Panel performa
  const row3 = 640;
  const panelH = 378;
  box(ctx, M, row3, W - M * 2, panelH);
  ctx.save();
  roundRect(ctx, M, row3, W - M * 2, panelH, 16); ctx.clip();
  ctx.fillStyle = YELLOW; ctx.fillRect(M, row3, W - M * 2, 46);
  ctx.restore();
  ctx.fillStyle = INK; ctx.fillRect(M, row3 + 46, W - M * 2, 4);
  ctx.lineWidth = 4; ctx.strokeStyle = INK; roundRect(ctx, M, row3, W - M * 2, panelH, 16); ctx.stroke();
  text(ctx, 'SYSTEM PERFORMANCE', M + 20, row3 + 32, { family: 'XPBlack', size: 21 });

  const barsX = M + 24;
  const barsW = 480;
  const latencyPct = clamp((d.latencyMs / 3000) * 100, 0, 100);
  const responsePct = clamp((d.responseMs / PING_THRESHOLDS.normalMs) * 100, 0, 100);
  [
    ['CPU Load', `${d.cpuPct.toFixed(1)}%`, d.cpuPct, PINK],
    ['Memory Usage', `${Math.round(d.mem.pct)}%`, d.mem.pct, BLUE],
    ['Disk Usage', `${Math.round(d.disk.pct)}%`, d.disk.pct, GREEN],
    ['Network Latency', `${d.latencyMs}ms`, latencyPct, d.status.color],
    ['Respon Bot', `${d.responseMs}ms · ${d.status.label}`, responsePct, d.status.color]
  ].forEach(([label, value, pct, color], i) => {
    const y = row3 + 82 + i * 58;
    text(ctx, label, barsX, y, { size: 17 });
    text(ctx, value, barsX + barsW, y, { size: 17, align: 'right' });
    bar(ctx, barsX, y + 10, barsW, pct, color);
  });

  const tableX = M + 560;
  const tableW = W - M * 2 - 560 - 24;
  ctx.fillStyle = INK; ctx.fillRect(tableX - 20, row3 + 70, 3, panelH - 92);
  [
    ['Chipset', d.cpuModel], ['CPU', d.cpuModel], ['GPU', d.gpu], ['CPU Cores', `${d.cores} Cores`], ['Max Clock', d.clock],
    ['OS', d.osName], ['Kernel', d.kernel], ['Location', d.location], ['ISP', d.geo.isp]
  ].forEach(([label, value], i) => {
    const y = row3 + 86 + i * 31.5;
    text(ctx, label, tableX, y, { family: 'XPBlack', size: 16 });
    text(ctx, value, tableX + tableW, y, { size: 16, shrink: 12, align: 'right', maxWidth: tableW - 130 });
    ctx.fillStyle = 'rgba(17,17,17,0.22)'; ctx.fillRect(tableX, y + 8, tableW, 2);
  });

  const stamp = d.generatedAt.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false });
  text(ctx, `Dashboard generated: ${stamp} WIB`, W / 2, H - 20, { family: 'XPMedium', size: 15, align: 'center' });

  return typeof canvas.encode === 'function' ? canvas.encode('png') : canvas.toBuffer('image/png');
}

// ---------------------------------------------------------------------------
// Kartu pemberitahuan (welcome / left / monitor saluran): gaya sama dengan kartu ping,
// foto profil ada di tengah. Tidak ada foto -> lingkaran berisi inisial.
// ---------------------------------------------------------------------------

// Foto profil WhatsApp sebagai Buffer. null kalau privasi menyembunyikan foto / gagal / kelamaan.
export async function fetchProfilePhoto(conn, jids, timeoutMs = 6000) {
  const list = [...new Set((Array.isArray(jids) ? jids : [jids]).map(value => String(value || '')).filter(Boolean))];
  if (typeof conn?.profilePictureUrl !== 'function') return null;
  for (const jid of list) {
    // 'image' = resolusi penuh; 'preview' = versi kecil (kadang tetap bisa diambil kalau yang penuh ditolak).
    for (const type of ['image', 'preview']) {
      let timer;
      try {
        const url = await Promise.race([
          conn.profilePictureUrl(jid, type),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), timeoutMs); })
        ]);
        if (!/^https?:\/\//i.test(String(url || ''))) continue;
        const controller = new AbortController();
        const fetchTimer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const response = await fetch(url, { signal: controller.signal });
          if (!response.ok) continue;
          const buffer = Buffer.from(await response.arrayBuffer());
          if (buffer.length) return buffer;
        } finally {
          clearTimeout(fetchTimer);
        }
      } catch {
        // coba ukuran / JID berikutnya
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

// Emoji & karakter kontrol dibuang karena font kartu tidak punya glyph-nya (jadi kotak kosong).
const cleanLabel = value => String(value ?? '')
  .replace(/[\p{Extended_Pictographic}\u200d\ufe0e\ufe0f\u200e\u200f\u202a-\u202e]/gu, '')
  .replace(/[*_`~]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

function drawAvatar(ctx, image, cx, cy, radius, accent, name) {
  // Cincin warna + bayangan keras, sama seperti kotak-kotak di kartu ping.
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx + 8, cy + 8, radius + 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(cx, cy, radius + 24, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, radius + 24, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
  if (image) {
    const side = Math.min(image.width, image.height);
    ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = accent; ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    const initial = (cleanLabel(name).match(/[\p{L}\p{N}]/u)?.[0] || '?').toUpperCase();
    text(ctx, initial, cx, cy + radius * 0.36, { family: 'XPBlack', size: Math.round(radius * 1.05), align: 'center' });
  }
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2); ctx.stroke();
}

function infoBox(ctx, x, y, w, h, label, value, color) {
  box(ctx, x, y, w, h, { radius: 14, shadow: 6, stroke: 3.5 });
  ctx.save();
  roundRect(ctx, x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = color; ctx.fillRect(x, y, w, 40);
  ctx.restore();
  ctx.fillStyle = INK; ctx.fillRect(x, y + 40, w, 3.5);
  ctx.lineWidth = 3.5; ctx.strokeStyle = INK; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, String(label).toUpperCase(), x + 16, y + 28, { family: 'XPBlack', size: 17, maxWidth: w - 32 });
  text(ctx, cleanLabel(value) || '-', x + 16, y + h - 26, { family: 'XPBlack', size: 27, shrink: 15, maxWidth: w - 32 });
}

// left / right: [{ label, value, color }] (maksimal 2 per sisi). avatar: Buffer gambar atau null.
export async function renderNoticeCard({
  eyebrow = '', title = '', badge = '', badgeColor = YELLOW, subBadge = '',
  name = '', tagline = '', avatar = null, accent = PINK,
  left = [], right = [], footer = ''
} = {}) {
  const { createCanvas, loadImage } = await loadCanvas();
  const W = 1200;
  const H = 700;
  const M = 48;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(17,17,17,0.07)';
  for (let gx = 20; gx < W; gx += 28) for (let gy = 20; gy < H; gy += 28) { ctx.beginPath(); ctx.arc(gx, gy, 1.6, 0, Math.PI * 2); ctx.fill(); }

  // Header
  text(ctx, cleanLabel(eyebrow).toUpperCase(), M, 62, { family: 'XPMedium', size: 17, maxWidth: 700 });
  text(ctx, cleanLabel(title).toUpperCase(), M, 124, { family: 'XPBlack', size: 50, shrink: 30, maxWidth: 740 });
  box(ctx, W - M - 330, 40, 330, 62, { fill: badgeColor, radius: 14, shadow: 6 });
  text(ctx, cleanLabel(badge).toUpperCase(), W - M - 165, 82, { family: 'XPBlack', size: 28, shrink: 18, align: 'center', maxWidth: 300 });
  if (subBadge) {
    box(ctx, W - M - 330, 114, 330, 44, { fill: WHITE, radius: 12, shadow: 5 });
    text(ctx, cleanLabel(subBadge).toUpperCase(), W - M - 165, 144, { family: 'XPBlack', size: 21, shrink: 13, align: 'center', maxWidth: 300 });
  }

  // Foto profil di tengah
  let image = null;
  if (avatar) { try { image = await loadImage(avatar); } catch { image = null; } }
  const cx = W / 2;
  const cy = 360;
  drawAvatar(ctx, image, cx, cy, 108, accent, name);

  // Nama + keterangan di bawah foto
  const shownName = cleanLabel(name) || 'Pengguna';
  ctx.font = font('XPBlack', 30);
  const pillW = clamp(ctx.measureText(shownName).width + 56, 220, 600);
  box(ctx, cx - pillW / 2, 520, pillW, 58, { fill: WHITE, radius: 14, shadow: 6 });
  text(ctx, shownName, cx, 560, { family: 'XPBlack', size: 30, shrink: 16, align: 'center', maxWidth: pillW - 36 });
  if (tagline) text(ctx, cleanLabel(tagline), cx, 616, { family: 'XPMedium', size: 22, shrink: 14, align: 'center', maxWidth: 900 });

  // Kotak info kiri & kanan
  const sideW = 360;
  const place = (items, x) => items.slice(0, 2).forEach((item, i) => {
    infoBox(ctx, x, 214 + i * 144, sideW, 124, item.label, item.value, item.color || BLUE);
  });
  place(left, M);
  place(right, W - M - sideW);

  if (footer) text(ctx, cleanLabel(footer), W / 2, H - 22, { family: 'XPMedium', size: 15, align: 'center', maxWidth: W - 120 });

  return typeof canvas.encode === 'function' ? canvas.encode('png') : canvas.toBuffer('image/png');
}

// ---------------------------------------------------------------------------
// Kartu member masuk / keluar (gaya kartu "Welcome" bot lain): latar memakai gambar sendiri
// (assets/welcome/bg_welcome.jpg), foto profil kotak membulat di kiri, panel kaca di kanan berisi
// nama, nomor, nama grup, dan jumlah member. Huruf unik & emoji tampil lewat font cadangan.
// ---------------------------------------------------------------------------

const WELCOME_BG_PATH = path.join(HERE, '..', 'assets', 'welcome', 'bg_welcome.jpg');
let welcomeBgPromise = null;

async function loadWelcomeBackground() {
  if (!welcomeBgPromise) {
    welcomeBgPromise = (async () => {
      try {
        const { loadImage } = await loadCanvas();
        return await loadImage(await fsp.readFile(WELCOME_BG_PATH));
      } catch {
        return null;
      }
    })();
  }
  const image = await welcomeBgPromise;
  if (!image) welcomeBgPromise = null; // gagal -> coba lagi di render berikutnya
  return image;
}

// Karakter tak terlihat / pengisi kosong dibuang (di font jadi kotak). ZWJ (\u200d) & VS16 (\ufe0f) dipertahankan untuk emoji.
const cleanFancy = value => String(value ?? '')
  .replace(/[\u3164\u115f\u1160\u2800]/g, ' ')
  .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2064\u180e\u061c\ufeff]/g, '')
  .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

// Deteksi glyph yang tidak ada di font manapun (tampil sebagai kotak kosong): digambar kecil lalu dibandingkan
// dengan gambar beberapa karakter yang pasti tidak ada (U+0378, U+10FFFD, dst). Sama persis = kotak -> dibuang. Hasil di-cache per karakter.
const glyphCache = new Map();
let tofuBitmaps = null; // kotak kosong punya bentuk berbeda untuk karakter BMP vs luar BMP

function glyphBitmap(createCanvas, ch) {
  const c = createCanvas(56, 56);
  const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 56, 56);
  g.fillStyle = '#000000'; g.font = font('XPBlack', 40); g.textBaseline = 'alphabetic';
  g.fillText(ch, 6, 42);
  return Buffer.from(g.getImageData(0, 0, 56, 56).data);
}

function hasGlyph(createCanvas, ch) {
  const code = ch.codePointAt(0);
  if (code < 0x250 || code === 0x200d || (code >= 0xfe00 && code <= 0xfe0f)) return true;
  if (glyphCache.has(ch)) return glyphCache.get(ch);
  let ok = true;
  try {
    tofuBitmaps ||= ['\u0378', '\u{10FFFD}', '\u{1FFFE}', '\uFFFF'].map(ref => glyphBitmap(createCanvas, ref));
    const bitmap = glyphBitmap(createCanvas, ch);
    ok = !tofuBitmaps.some(tofu => tofu.equals(bitmap));
  } catch {
    ok = true;
  }
  if (glyphCache.size > 4000) glyphCache.clear();
  glyphCache.set(ch, ok);
  return ok;
}

// Bersihkan teks kartu: buang karakter tak terlihat & karakter yang akan jadi kotak, lalu rapikan spasi.
function cleanCardText(createCanvas, value) {
  const base = cleanFancy(value);
  let out = '';
  for (const ch of Array.from(base)) out += hasGlyph(createCanvas, ch) ? ch : '';
  return out.replace(/\s+/g, ' ').trim();
}

function coverImage(ctx, image, W, H) {
  const scale = Math.max(W / image.width, H / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  ctx.drawImage(image, (W - w) / 2, (H - h) / 2, w, h);
}

// Blur sederhana tanpa ctx.filter: kecilkan lalu besarkan lagi (dua tahap).
function blurredCopy(createCanvas, source, W, H) {
  let current = source;
  for (const factor of [8, 22]) {
    const small = createCanvas(Math.max(6, Math.round(W / factor)), Math.max(6, Math.round(H / factor)));
    const sctx = small.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(current, 0, 0, small.width, small.height);
    current = small;
  }
  const out = createCanvas(W, H);
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(current, 0, 0, W, H);
  return out;
}

function ellipsize(ctx, value, maxWidth) {
  const chars = Array.from(String(value));
  if (ctx.measureText(chars.join('')).width <= maxWidth) return chars.join('');
  while (chars.length > 1 && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars.pop();
  return `${chars.join('').trimEnd()}…`;
}

function wrapLines(ctx, value, maxWidth, maxLines = 2) {
  const lines = [];
  let line = '';
  for (const word of String(value).split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) { line = test; continue; }
    if (line) { lines.push(line); line = ''; }
    if (ctx.measureText(word).width <= maxWidth) { line = word; continue; }
    let chunk = '';
    for (const ch of Array.from(word)) {
      if (chunk && ctx.measureText(chunk + ch).width > maxWidth) { lines.push(chunk); chunk = ''; }
      chunk += ch;
    }
    line = chunk;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = ellipsize(ctx, `${kept[maxLines - 1]}…`, maxWidth);
    return kept;
  }
  return lines;
}

function spacedText(ctx, value, x, y, spacing) {
  let cx = x;
  for (const ch of Array.from(String(value))) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

function defaultAvatar(ctx, x, y, size) {
  // Siluet orang abu-abu ala foto profil bawaan WhatsApp.
  ctx.fillStyle = '#6B7C85'; ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#DFE5E7';
  ctx.beginPath(); ctx.arc(x + size / 2, y + size * 0.37, size * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + size / 2, y + size * 0.86, size * 0.31, size * 0.30, 0, Math.PI, 0); ctx.fill();
}

// Kartu member masuk / keluar. kind: 'welcome' | 'left'.
// name boleh kosong (dipakai nomor); number tanpa '+'; lidDigits dipakai bila nomor asli tidak bisa dipastikan.
export async function renderMemberCard({ kind = 'welcome', name = '', number = '', lidDigits = '', groupName = '', memberCount = 0, avatar = null, dateText = '' } = {}) {
  const { createCanvas, loadImage } = await loadCanvas();
  const welcome = kind !== 'left';
  const W = 1280;
  const H = 720;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const accent = welcome ? '#FFC2E2' : '#C9B8FF';

  // Latar: gambar sendiri (cover). Tidak ada file -> gradasi pink.
  const bg = await loadWelcomeBackground();
  if (bg) coverImage(ctx, bg, W, H);
  else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FFD9EC'); g.addColorStop(1, '#C9B8FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // ---- Tata letak isi panel (diukur dulu supaya tinggi panel menyesuaikan, tidak ada teks bertabrakan) ----
  const px = 660, pw = 560, pr = 44, pad = 46;
  const tw = pw - pad * 2;
  const shownNumber = number ? `+${number}` : '';
  const idLine = shownNumber || (lidDigits ? `ID ${lidDigits}` : '');
  const shownName = cleanCardText(createCanvas, name) || shownNumber || (lidDigits ? `ID ${lidDigits}` : 'Member');
  const group = cleanCardText(createCanvas, groupName) || 'Grup';

  let nameSize = 60;
  ctx.font = font('XPBlack', nameSize);
  while (nameSize > 36 && ctx.measureText(shownName).width > tw) { nameSize -= 2; ctx.font = font('XPBlack', nameSize); }
  const nameLines = ctx.measureText(shownName).width <= tw ? [shownName] : wrapLines(ctx, shownName, tw, 2);
  const nameLead = Math.round(nameSize * 1.18);
  ctx.font = font('XPBold', 34);
  const groupLines = wrapLines(ctx, group, tw, 2);

  // y relatif terhadap tepi atas panel
  let ry = 78;                         // baris label WELCOME / GOODBYE
  const labelY = ry;
  ry += 42 + nameSize;                 // baris nama pertama
  const nameY = ry;
  ry += nameLead * (nameLines.length - 1);
  ry += 44;                            // nomor / ID
  const idY = ry;
  if (idLine && idLine !== shownName) ry += 38;
  const phraseY = ry;                  // keterangan "baru saja bergabung"
  ry += 34;
  const dividerY = ry;
  ry += 40;
  const groupLabelY = ry;
  ry += 42;
  const groupY = ry;
  ry += 42 * (groupLines.length - 1);
  const pillH = 56;
  const pillY = ry + 46;
  const ph = pillY + pillH + pad - 6;
  const py = Math.round((H - ph) / 2);

  // Panel kaca di kanan: salinan latar yang di-blur + lapisan gelap + garis tepi tipis.
  const blurred = blurredCopy(createCanvas, canvas, W, H);
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,40,0.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
  roundRect(ctx, px, py, pw, ph, pr); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, px, py, pw, ph, pr); ctx.clip();
  ctx.drawImage(blurred, 0, 0);
  ctx.fillStyle = 'rgba(28,14,36,0.60)'; ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, px + 1, py + 1, pw - 2, ph - 2, pr); ctx.stroke();

  // Foto profil kotak membulat di kiri (ada foto -> foto; tidak ada -> siluet bawaan).
  const as = 300, ax = 68, ay = Math.round((H - as) / 2), ar = 58;
  let image = null;
  if (avatar) { try { image = await loadImage(avatar); } catch { image = null; } }
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,40,0.45)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
  roundRect(ctx, ax - 10, ay - 10, as + 20, as + 20, ar + 10); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, ax, ay, as, as, ar); ctx.clip();
  if (image) {
    const side = Math.min(image.width, image.height);
    ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, ax, ay, as, as);
  } else {
    defaultAvatar(ctx, ax, ay, as);
  }
  ctx.restore();
  // Lencana kecil di sudut foto
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,40,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ax + as - 22, ay + as - 22, 46, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(ax + as - 22, ay + as - 22, 38, 0, Math.PI * 2); ctx.fill();
  ctx.font = font('XPBold', 40); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF';
  ctx.fillText(welcome ? '👋' : '🥀', ax + as - 22, ay + as - 20);
  ctx.textBaseline = 'alphabetic';

  // ---- Isi panel ----
  const tx = px + pad;
  ctx.textAlign = 'left';

  ctx.font = font('XPBlack', 26); ctx.fillStyle = accent;
  spacedText(ctx, welcome ? 'WELCOME' : 'GOODBYE', tx, py + labelY, 7);
  ctx.fillRect(tx, py + labelY + 16, 64, 4);

  ctx.font = font('XPBlack', nameSize); ctx.fillStyle = '#FFFFFF';
  nameLines.forEach((line, i) => ctx.fillText(line, tx, py + nameY + i * nameLead));

  if (idLine && idLine !== shownName) {
    ctx.font = font('XPBold', 30); ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(ellipsize(ctx, idLine, tw), tx, py + idY);
  }
  ctx.font = font('XPMedium', 25); ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText(welcome ? 'baru saja bergabung ke grup' : 'telah meninggalkan grup', tx, py + phraseY);

  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(tx, py + dividerY, tw, 2);
  ctx.font = font('XPBlack', 19); ctx.fillStyle = accent;
  spacedText(ctx, 'GRUP', tx, py + groupLabelY, 5);
  ctx.font = font('XPBold', 34); ctx.fillStyle = '#FFFFFF';
  groupLines.forEach((line, i) => ctx.fillText(line, tx, py + groupY + i * 42));

  // Pil jumlah member + tanggal di dasar panel
  if (memberCount) {
    const label = welcome ? `${memberCount} members` : `sisa ${memberCount} members`;
    ctx.font = font('XPBold', 26);
    const pillW = Math.min(tw, ctx.measureText(label).width + 52);
    roundRect(ctx, tx, py + pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle';
    ctx.fillText(label, tx + 26, py + pillY + pillH / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  }
  if (dateText) {
    // Tanggal hanya digambar kalau muat di sebelah pil (tidak menimpa pil).
    ctx.font = font('XPMedium', 20);
    const dateLabel = `${dateText} WIB`;
    const pillRight = memberCount ? tx + Math.min(tw, (() => { ctx.font = font('XPBold', 26); return ctx.measureText(welcome ? `${memberCount} members` : `sisa ${memberCount} members`).width + 52; })()) : tx;
    ctx.font = font('XPMedium', 20);
    if (px + pw - pad - ctx.measureText(dateLabel).width >= pillRight + 18) {
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.textAlign = 'right';
      ctx.fillText(dateLabel, px + pw - pad, py + pillY + pillH / 2 + 8);
      ctx.textAlign = 'left';
    }
  }

  return typeof canvas.encode === 'function' ? canvas.encode('jpeg', 92) : canvas.toBuffer('image/jpeg', 92);
}

// Mengubah peserta grup (string JID atau objek dari Baileys) menjadi identitas lengkap:
// nama (kalau pernah terlihat), nomor asli (LID dipetakan ke nomor), ID LID, dan daftar JID untuk mengambil foto.
export async function resolveMemberIdentity(conn, chat, participant) {
  const raw = participant && typeof participant === 'object' ? participant : { id: String(participant || '') };
  const ids = [...new Set([raw.id, raw.phoneNumber, raw.jid, raw.lid, raw.pn, raw.alt, raw.participantAlt]
    .filter(value => typeof value === 'string' && value))];
  let pn = ids.find(value => /@s\.whatsapp\.net$/i.test(value)) || '';
  let lid = ids.find(value => /@lid$/i.test(value)) || '';
  let name = String(raw.name || raw.notify || raw.pushName || raw.verifiedName || '').trim();

  try {
    const { resolveToPhoneJid } = await import('./mentionResolver.js');
    for (const id of ids) {
      const info = await resolveToPhoneJid(conn, chat, id).catch(() => null);
      if (!info) continue;
      if (!pn && info.pn) pn = info.pn;
      if (!lid && info.lid) lid = info.lid;
      if (!name && info.name) name = info.name;
      if (pn && name) break;
    }
  } catch {
    // resolver tidak tersedia: pakai data yang ada
  }

  if (!name) {
    for (const id of [pn, lid, ...ids]) {
      const contact = conn?.store?.contacts?.[id] || conn?.contacts?.[id] || global.store?.contacts?.[id];
      const found = String(contact?.name || contact?.notify || contact?.verifiedName || contact?.pushName || '').trim();
      if (found) { name = found; break; }
    }
  }

  const strip = jid => String(jid || '').split('@')[0].split(':')[0];
  const number = /^\d{5,20}$/.test(strip(pn)) ? strip(pn) : '';
  const lidDigits = /^\d{5,30}$/.test(strip(lid)) ? strip(lid) : '';
  return {
    name: cleanFancy(name).slice(0, 80),
    number,
    lidDigits,
    pn,
    lid,
    photoJids: [...new Set([pn, lid, ...ids].filter(Boolean))]
  };
}

// Contoh tampilan untuk .setwelcome / .setleft: kartu memakai identitas & foto profil orang yang mengetik perintah.
export async function sendMemberCardPreview({ conn, m, kind = 'welcome', caption = '' } = {}) {
  try {
    const chat = m?.chat || m?.key?.remoteJid;
    if (!conn || !chat) return false;
    const sender = String(m?.sender || m?.key?.participant || '');
    const identity = await resolveMemberIdentity(conn, chat, {
      id: sender,
      alt: String(m?.key?.participantAlt || m?.participantAlt || ''),
      pushName: m?.pushName || m?.pushname || ''
    });
    let groupName = 'Grup ini';
    let memberCount = 0;
    try {
      const meta = await conn.groupMetadata(chat);
      groupName = meta?.subject || groupName;
      memberCount = Array.isArray(meta?.participants) ? meta.participants.length : 0;
    } catch {}
    const avatar = await fetchProfilePhoto(conn, identity.photoJids, 5000);
    const image = await renderMemberCard({
      kind,
      name: identity.name,
      number: identity.number,
      lidDigits: identity.lidDigits,
      groupName, memberCount, avatar,
      dateText: new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date())
    });
    await conn.sendMessage(chat, { image, caption: String(caption || '').slice(0, 1000) }, { quoted: m });
    return true;
  } catch (error) {
    console.warn('[MEMBER CARD PREVIEW]', error?.message || error);
    return false;
  }
}
// Dipakai plugin lama (setwelcome/setleft) yang tidak bisa meng-import modul ini langsung.
globalThis.sendMemberCardPreview = sendMemberCardPreview;

// Render dijalankan satu per satu: banyak .ping bersamaan tidak menumpuk beban CPU.
let renderTail = Promise.resolve();
function renderSerial(data) {
  const run = renderTail.then(() => renderPingCard(data));
  renderTail = run.then(() => {}, () => {});
  return run;
}

// ---------------------------------------------------------------------------
// Handler command
// ---------------------------------------------------------------------------

export async function handlePingCommand({ conn, m, replyV1, reply } = {}) {
  const startedAt = Date.now();
  const send = typeof replyV1 === 'function' ? replyV1 : reply;
  const queue = globalThis.xeryuuInboundLimiter?.snapshot?.();

  // Reaksi cuma pemanis; dilewati saat bot sedang ramai supaya tidak menambah kiriman ke WhatsApp.
  if (!queue || queue.queued <= 3) {
    void Promise.resolve(conn?.sendMessage?.(m.chat, { react: { text: '🏓', key: m.key } })).catch(() => {});
  }

  const data = await collectPingData({ conn, m, startedAt });
  const caption = buildPingCaption(data);
  let image = null;
  try {
    image = await renderSerial(data);
  } catch (error) {
    console.error('[PING CARD]', error?.message || error);
  }

  if (image) {
    await conn.sendMessage(m.chat, { image, caption }, { quoted: m });
  } else if (typeof send === 'function') {
    await send(caption);
  }
  return true;
}

export default { handlePingCommand, collectPingData, buildPingCaption, renderPingCard, renderNoticeCard, renderMemberCard, resolveMemberIdentity, fetchProfilePhoto, sendMemberCardPreview, classifyResponse, warmUpPingGeo, PING_THRESHOLDS };
