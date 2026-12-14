import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import axios from 'axios';
const getFFmpegPath = () => globalThis.sharedServices.getFFmpegPath();

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';
const WA_VIDEO_LIMIT = 16 * 1024 * 1024; // di atas ini video dikirim sebagai dokumen (sama seperti Mornye)
const DEFAULT_LOADER_KEY = 'dfcb6d76f2f6a9894gjkege8a4ab232222'; // kunci bawaan loader.to dari SC Mornye

// ---------- konfigurasi (default = settings.js Mornye; bisa diubah lewat global.downloader) ----------
function cfg() {
  const g = globalThis.downloader && typeof globalThis.downloader === 'object' ? globalThis.downloader : {};
  const ytdlp = g.ytdlp && typeof g.ytdlp === 'object' ? g.ytdlp : {};
  return {
    maxMB: Number(g.maxMB) > 0 ? Number(g.maxMB) : 80,
    cobalt: g.cobalt && typeof g.cobalt === 'object' ? g.cobalt : {},
    scriptmind: g.scriptmind !== false,
    ytultra: g.ytultra !== false,
    cobaltPool: g.cobaltPool !== false,
    ytdlp: {
      path: String(ytdlp.path || g.ytdlpPath || ''),
      cookies: String(ytdlp.cookies || ''),
      proxy: String(ytdlp.proxy || ''),
      autoInstall: ytdlp.autoInstall !== false,
      maxMinutes: Number(ytdlp.maxMinutes) > 0 ? Number(ytdlp.maxMinutes) : 30
    },
    loaderKey: String(g.loaderKey || globalThis.xeryuuApiKeys?.loaderToApiKey || process.env.LOADERTO_API_KEY || DEFAULT_LOADER_KEY)
  };
}

const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms) => Promise.race([p, new Promise((unused, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

// ---------- URL ----------
export function getUrl(input) {
  const m = String(Array.isArray(input) ? input.join(' ') : input || '').match(/https?:\/\/[^\s]+/i);
  return m ? m[0] : null;
}

export function hostIs(url, domains) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    return domains.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

export const isYoutubeUrl = (url) => hostIs(url, ['youtube.com', 'youtu.be']);

// ---------- Pencarian YouTube tanpa API key (membaca ytInitialData) ----------
const ytText = (node) => node?.simpleText ?? node?.runs?.map((r) => r.text).join('') ?? '';

function collectRenderers(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.videoRenderer?.videoId) out.push(node.videoRenderer);
  for (const v of Array.isArray(node) ? node : Object.values(node)) collectRenderers(v, out);
  return out;
}

export function parseSearchResults(html, limit = 10) {
  const m = String(html).match(/var ytInitialData\s*=\s*(\{.*?\});\s*<\/script>/s);
  if (!m) return [];
  let data;
  try {
    data = JSON.parse(m[1]);
  } catch {
    return [];
  }
  const seen = new Set();
  const items = [];
  for (const v of collectRenderers(data)) {
    if (seen.has(v.videoId)) continue;
    seen.add(v.videoId);
    const duration = ytText(v.lengthText);
    if (!duration) continue; // lewati live / shorts tanpa durasi
    items.push({
      id: v.videoId,
      url: `https://www.youtube.com/watch?v=${v.videoId}`,
      title: ytText(v.title),
      channel: ytText(v.ownerText) || ytText(v.longBylineText),
      duration
    });
    if (items.length >= limit) break;
  }
  return items;
}

export async function searchYoutube(query, limit = 10) {
  let res;
  try {
    res = await axios.get('https://www.youtube.com/results', {
      params: { search_query: query, hl: 'id', gl: 'ID' },
      headers: { 'User-Agent': UA, 'Accept-Language': 'id-ID,id;q=0.9,en;q=0.7', Cookie: 'CONSENT=YES+1' },
      timeout: 15000
    });
  } catch {
    throw new Error('YouTube tidak bisa dihubungi, coba lagi nanti.');
  }
  const items = parseSearchResults(res.data, limit);
  if (!items.length) throw new Error('Video tidak ditemukan.');
  return items;
}

// ---------- Unduh & kirim ----------
export async function fetchBuffer(url, extraHeaders = {}) {
  const maxMB = cfg().maxMB;
  const limit = maxMB * 1024 * 1024;
  try {
    const res = await axios.get(url, {
      responseType: 'arraybuffer',
      headers: { 'User-Agent': UA, ...extraHeaders },
      timeout: 120000,
      maxContentLength: limit,
      maxBodyLength: limit
    });
    return { buffer: Buffer.from(res.data), mime: res.headers?.['content-type'] || '' };
  } catch (err) {
    if (/maxContentLength|maxBodyLength/i.test(String(err?.message || ''))) {
      throw new Error(`Ukuran file melebihi batas ${maxMB} MB.`);
    }
    const status = err?.response?.status;
    throw new Error(status ? `Gagal mengunduh file media (HTTP ${status}).` : `Gagal mengunduh file media (${err?.code || 'jaringan'}).`);
  }
}

// Video di atas 16 MB dikirim sebagai dokumen supaya tetap sampai.
export async function sendVideoBuffer(sock, from, quoted, buffer, { filename, caption } = {}) {
  const q = quoted ? { quoted } : undefined;
  if (buffer.length > WA_VIDEO_LIMIT) {
    return sock.sendMessage(from, { document: buffer, mimetype: 'video/mp4', fileName: filename || 'video.mp4', caption }, q);
  }
  return sock.sendMessage(from, { video: buffer, mimetype: 'video/mp4', caption }, q);
}

// ---------- ffmpeg ----------
let ffBin;
function ffmpegBin() {
  if (ffBin !== undefined) return ffBin;
  for (const candidate of [...new Set(['ffmpeg', getFFmpegPath()])]) {
    try {
      if (spawnSync(candidate, ['-version'], { stdio: 'ignore', timeout: 15000 }).status === 0) return (ffBin = candidate);
    } catch {}
  }
  return (ffBin = null);
}
export const hasFfmpeg = () => !!ffmpegBin();

async function ffmpegRun(inputs, outExt, buildArgs, timeoutMs = 120000) {
  const bin = ffmpegBin();
  if (!bin) throw new Error('ffmpeg belum terpasang');
  const id = `xyt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const files = inputs.map((unused, i) => path.join(os.tmpdir(), `${id}.in${i}`));
  const output = path.join(os.tmpdir(), `${id}.${outExt}`);
  try {
    inputs.forEach((b, i) => fs.writeFileSync(files[i], b));
    await new Promise((resolve, reject) => {
      const p = spawn(bin, ['-y', ...buildArgs(files, output)], { stdio: ['ignore', 'ignore', 'pipe'] });
      let err = '';
      p.stderr.on('data', (d) => { err = (err + d).slice(-600); });
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')); }, timeoutMs);
      p.on('error', (e) => { clearTimeout(t); reject(e); });
      p.on('close', (c) => {
        clearTimeout(t);
        c === 0 ? resolve() : reject(new Error(`ffmpeg ${c}: ${err.trim().split('\n').slice(-3).join(' | ')}`));
      });
    });
    return fs.readFileSync(output);
  } finally {
    for (const f of [...files, output]) fs.rmSync(f, { force: true });
  }
}

// ---------- Pemeriksaan media (mediafix Mornye) ----------
export function sniff(buf) {
  if (!buf || buf.length < 12) return 'unknown';
  if (buf.slice(0, 3).toString() === 'ID3') return 'mp3';
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return 'mp3';
  if (buf.slice(4, 8).toString() === 'ftyp') {
    const brand = buf.slice(8, 12).toString();
    return /^(M4A|M4B|mp42isom)$/.test(brand) || brand.startsWith('M4A') ? 'm4a' : 'mp4';
  }
  if (buf.slice(0, 4).toString() === 'OggS') return 'ogg';
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm';
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WAVE') return 'wav';
  return 'unknown';
}

function imageType(b) {
  if (!b || b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x89 && b.slice(1, 4).toString() === 'PNG') return 'png';
  if (b.slice(0, 4).toString() === 'GIF8') return 'gif';
  if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

// Jenis trek MP4 dari kotak "hdlr": 'vide' (gambar) / 'soun' (suara). Tanpa ffprobe.
function mp4Tracks(buf) {
  const t = new Set();
  let i = 0;
  while ((i = buf.indexOf('hdlr', i)) !== -1) {
    const h = buf.toString('latin1', i + 12, i + 16);
    if (h === 'vide' || h === 'soun') t.add(h);
    i += 4;
  }
  return t;
}

// type: 'image' | 'video' | 'audio' | 'invalid'
export function inspect(buf) {
  if (imageType(buf)) return { type: 'image', ext: imageType(buf) };
  const s = sniff(buf);
  if (s === 'mp4' || s === 'm4a') {
    const tr = mp4Tracks(buf);
    const v = tr.has('vide');
    const a = tr.has('soun');
    if (!v && !a) return { type: 'invalid' };
    return { type: v ? 'video' : 'audio', hasVideo: v, hasAudio: a, ext: v ? 'mp4' : 'm4a' };
  }
  if (s === 'webm') return { type: 'video', hasVideo: true, hasAudio: true, ext: 'webm' };
  if (s === 'mp3' || s === 'ogg' || s === 'wav') return { type: 'audio', hasAudio: true, ext: s };
  return { type: 'invalid' };
}

// Video WebM/MKV diubah ke MP4 (H.264/AAC) bila bisa; kalau gagal kirim apa adanya.
export async function toPlayableVideo(buffer) {
  const t = sniff(buffer);
  if (t === 'mp4' || t === 'm4a') return { buffer, ext: 'mp4' };
  if ((t === 'webm' || t === 'unknown') && hasFfmpeg()) {
    try {
      const out = await ffmpegRun([buffer], 'mp4', ([i], o) => ['-i', i, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', 'faststart', o], 240000);
      if (out.length > 5000) return { buffer: out, ext: 'mp4' };
    } catch (e) {
      console.log('[YTMP4] konversi video gagal:', e.message);
    }
  }
  return { buffer, ext: 'mp4' };
}

// Gabungkan video-saja + audio-saja menjadi satu MP4 (tanpa encode ulang)
export async function muxVideoAudio(videoBuf, audioBuf) {
  return ffmpegRun([videoBuf, audioBuf], 'mp4', ([v, a], o) => ['-i', v, '-i', a, '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-shortest', '-movflags', 'faststart', o]);
}

// ---------- Mesin: cobalt milik owner ----------
async function cobaltOwner(url, { audio = false } = {}) {
  const c = cfg().cobalt;
  if (!c.url) throw new Error('belum diatur');
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': UA };
  if (c.apiKey) headers.Authorization = `Api-Key ${c.apiKey}`;
  let res;
  try {
    const body = { url, videoQuality: '720', filenameStyle: 'basic' };
    if (audio) Object.assign(body, { downloadMode: 'audio', audioFormat: 'mp3', audioBitrate: '128' });
    res = await axios.post(c.url, body, { headers, timeout: 40000, validateStatus: () => true });
  } catch {
    throw new Error('server downloader tidak bisa dihubungi');
  }
  const d = res.data;
  if (!d || typeof d !== 'object') throw new Error('respons tidak valid');
  if (d.status === 'error') throw new Error(`gagal (${d.error?.code || 'unknown'})`);
  if ((d.status === 'tunnel' || d.status === 'redirect') && d.url) return { url: d.url, title: d.filename };
  if (d.status === 'picker' && Array.isArray(d.picker) && d.picker[0]?.url) return { url: d.picker[0].url, title: d.filename };
  throw new Error('respons tidak dikenali');
}

// ---------- Mesin: scriptmind.co ----------
const urlOf = (x) => (typeof x === 'string' ? x : x && typeof x.url === 'string' ? x.url : null);
const isHttp = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);

export async function scriptmindResolve(url) {
  let res;
  try {
    res = await axios.post(
      'https://scriptmind.co/api/media/resolve/preview',
      { url, platform: 'youtube', pageType: 'video', guestId: crypto.randomUUID() },
      { headers: { 'Content-Type': 'application/json' }, timeout: 60000, validateStatus: () => true }
    );
  } catch (err) {
    throw new Error(`tidak bisa dihubungi (${err.code || err.message})`);
  }
  const body = res.data;
  if (!body || body.success !== true) {
    const m = body?.message;
    throw new Error(`ditolak (${typeof m === 'string' ? m.slice(0, 80) : `HTTP ${res.status}`})`);
  }
  const data = body.result || {};
  let media;
  try {
    media = typeof data.resolvedMediaJson === 'string' ? JSON.parse(data.resolvedMediaJson) : data.resolvedMediaJson;
  } catch {
    throw new Error('data media tidak terbaca');
  }
  const tunnel = Array.isArray(media?.tunnel) ? media.tunnel.map(urlOf).filter(isHttp) : [];
  if (!tunnel.length) throw new Error('URL media tidak ditemukan');
  // tunnel[0] = video, tunnel[1] = audio (bila ada dua entri)
  return {
    title: data.title || '',
    video: tunnel[0],
    audio: tunnel[1] || tunnel[0],
    hasSeparate: tunnel.length > 1
  };
}

// ---------- Mesin: ytultra.com ----------
export async function ytultraFetch(url) {
  let res;
  try {
    res = await axios.post(
      'https://api.ytultra.com/ikool/youtube/download',
      { url },
      {
        headers: {
          'Content-Type': 'application/json',
          referer: 'https://www.ytultra.com/id/youtube-video-downloader/',
          origin: 'https://www.ytultra.com',
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'
        },
        timeout: 30000
      }
    );
  } catch (err) {
    throw new Error(`tidak bisa dihubungi (${err.response?.status || err.code || err.message})`);
  }
  const data = res.data?.data;
  if (!data || !Array.isArray(data.medias) || !data.medias.length) throw new Error('daftar media kosong');
  return { title: data.title || data.name || '', medias: data.medias };
}

const mediaText = (m) => [m.type, m.mimeType, m.mime, m.format, m.extension, m.ext, m.label, m.quality].filter(Boolean).join(' ').toLowerCase();
const extOf = (m) => String(m.extension || m.ext || (String(m.url).split('?')[0].split('.').pop() || '')).toLowerCase();
const heightOf = (m) => Number(m.height) || Number((String(m.quality || m.label || '').match(/(\d{3,4})\s*p/i) || [])[1]) || 0;

function isAudioMedia(m) {
  const t = mediaText(m);
  if (m.audioAvailable === true && m.videoAvailable === false) return true;
  if (/audio|mp3|m4a|opus|aac|kbps/.test(t) && !/video|mp4|webm\b.*\d{3,4}p|\d{3,4}p/.test(t)) return true;
  return ['mp3', 'm4a', 'opus', 'aac'].includes(extOf(m));
}
const mediaHasSound = (m) => m.audioAvailable !== false && m.hasAudio !== false && m.is_audio !== false;

// Video bersuara paling dekat 720p tanpa melebihi; kalau semua lebih tinggi, ambil yang terendah.
export function ytultraPickVideo(medias) {
  const usable = (medias || []).filter((m) => m && typeof m.url === 'string' && /^https?:\/\//.test(m.url));
  const vids = usable.filter((m) => !isAudioMedia(m) && mediaHasSound(m));
  if (!vids.length) return null;
  const under = vids.filter((m) => !heightOf(m) || heightOf(m) <= 720).sort((a, b) => heightOf(b) - heightOf(a) || (extOf(a) === 'mp4' ? -1 : 1));
  return (under.length ? under : vids.sort((a, b) => heightOf(a) - heightOf(b)))[0];
}

// ---------- Mesin: loader.to (savenow) ----------
const LOADER_BASE = 'https://p.savenow.to';
const LOADER_HEAD = { accept: '*/*', Referer: 'https://en.loader.to/', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36' };

export async function loadertoGet(url, format = '720') {
  const q = new URLSearchParams({ format, url, apikey: cfg().loaderKey, add_info: '1' });
  const { data: first } = await axios.get(`${LOADER_BASE}/api/v2/download?${q}`, { headers: LOADER_HEAD, timeout: 30000 });
  if (!first?.success) throw new Error(first?.error || 'permintaan ditolak server');
  let res = first;
  for (let i = 0; i < 50 && !(res.download_url || res.url); i++) {
    await sleep(1500);
    const { data } = await axios.get(`${LOADER_BASE}/api/progress`, { params: { id: first.id, _: Date.now() }, headers: LOADER_HEAD, timeout: 20000 });
    res = data || {};
    if (res.error || /fail|error|gagal/i.test(res.text || '')) throw new Error(res.text || res.error || 'proses gagal');
  }
  const link = res.download_url || res.url;
  if (!link) throw new Error('timeout menunggu hasil');
  return { url: link, title: first.info?.title || 'YouTube' };
}

// ---------- Mesin: izuka ----------
export async function izukaGet(url) {
  const { data } = await axios.get(`https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`, { timeout: 25000 });
  const vids = (data?.result?.video_normal || [])
    .filter((v) => v && v.ext === 'mp4' && v.url)
    .sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
  // utamakan <=720p supaya cepat terkirim
  const pick = vids.find((v) => parseInt(v.quality) <= 720) || vids[0];
  if (!pick) throw new Error('tidak ada video');
  return { url: pick.url, title: data?.result?.title };
}

// ---------- Mesin: cobalt komunitas ----------
const COBALT_UA = 'Mornye-bot/1.9 (+personal WhatsApp bot; low volume)';
const COBALT_LISTS = ['https://instances.cobalt.best/instances.json', 'https://instances.cobalt.best/api/instances.json'];
let cobaltCache = { at: 0, list: [] };
const cobaltBad = new Map(); // host -> waktu boleh dicoba lagi

async function cobaltInstances() {
  if (Date.now() - cobaltCache.at < 30 * 60 * 1000 && cobaltCache.list.length) return cobaltCache.list;
  let data;
  for (const u of COBALT_LISTS) {
    try {
      data = (await axios.get(u, { headers: { 'User-Agent': COBALT_UA }, timeout: 15000 })).data;
      if (Array.isArray(data)) break;
    } catch {}
  }
  if (!Array.isArray(data)) return cobaltCache.list;
  cobaltCache = { at: Date.now(), list: data };
  return data;
}

export async function cobaltPoolResolve(url, { tries = 4, audio = false } = {}) {
  const list = await cobaltInstances();
  const candidates = list
    .filter((i) => i && i.api && (i.online === true || i.online?.api === true) && i.services?.youtube === true && !i.nodomain)
    .filter((i) => !(cobaltBad.get(i.api) > Date.now()))
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, 8);
  if (!candidates.length) throw new Error('tidak ada instance yang tersedia');
  const body = { url, filenameStyle: 'basic', videoQuality: '720' };
  if (audio) Object.assign(body, { downloadMode: 'audio', audioFormat: 'mp3', audioBitrate: '128' });
  const notes = [];
  for (const inst of candidates.slice(0, tries)) {
    const base = `${inst.protocol || 'https'}://${inst.api}/`;
    try {
      const res = await axios.post(base, body, {
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': COBALT_UA },
        timeout: 20000,
        validateStatus: () => true
      });
      const d = res.data;
      if (d && (d.status === 'tunnel' || d.status === 'redirect') && d.url) return { url: d.url, filename: d.filename, instance: inst.api };
      if (d && d.status === 'picker' && Array.isArray(d.picker) && d.picker[0]?.url && !audio) return { url: d.picker[0].url, filename: d.filename, instance: inst.api };
      const code = d?.error?.code || `HTTP ${res.status}`;
      notes.push(`${inst.api}: ${String(code).replace('error.api.', '')}`);
      cobaltBad.set(inst.api, Date.now() + (/auth|jwt|key/i.test(code) ? 6 * 3600e3 : 10 * 60e3));
    } catch (err) {
      notes.push(`${inst.api}: ${err.code || 'gagal'}`);
      cobaltBad.set(inst.api, Date.now() + 10 * 60e3);
    }
  }
  throw new Error(`semua instance gagal (${notes.slice(0, 3).join('; ')})`);
}

// ---------- Mesin: yt-dlp ----------
const BIN_DIR = path.join(ROOT, 'bin');
const COOKIES_FILE = path.join(BIN_DIR, 'cookies.txt');
const PROXY_FILE = path.join(BIN_DIR, 'proxy.txt');
const readTrim = (f) => { try { return fs.readFileSync(f, 'utf8').trim(); } catch { return ''; } };
const ytdlpCfg = () => {
  const c = { ...cfg().ytdlp };
  if (!c.cookies && fs.existsSync(COOKIES_FILE)) c.cookies = COOKIES_FILE;
  if (!c.proxy) c.proxy = readTrim(PROXY_FILE);
  return c;
};
const isTermux = () => /com\.termux/.test(process.env.PREFIX || '');
let ytdlpResolved = null;
let ytdlpInstalling = null;
let jsArgs = null;

function ytdlpAsset() {
  if (isTermux()) return null;
  if (process.platform === 'win32') return 'yt-dlp.exe';
  if (process.platform === 'darwin') return 'yt-dlp_macos';
  if (process.platform === 'linux') return process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : process.arch === 'x64' ? 'yt-dlp_linux' : null;
  return null;
}
const ytdlpLocalBin = () => path.join(BIN_DIR, process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp');

function ytdlpWorks(cmd, pre = []) {
  try {
    const r = spawnSync(cmd, [...pre, '--version'], { timeout: 20000, encoding: 'utf8' });
    return r.status === 0 ? String(r.stdout).trim() : null;
  } catch {
    return null;
  }
}

function ytdlpFind() {
  if (ytdlpResolved) return ytdlpResolved;
  const list = [];
  const c = ytdlpCfg();
  if (c.path) list.push({ cmd: c.path, pre: [] });
  if (fs.existsSync(ytdlpLocalBin())) list.push({ cmd: ytdlpLocalBin(), pre: [] });
  list.push({ cmd: 'yt-dlp', pre: [] }, { cmd: 'python3', pre: ['-m', 'yt_dlp'] }, { cmd: 'python', pre: ['-m', 'yt_dlp'] });
  for (const item of list) {
    const v = ytdlpWorks(item.cmd, item.pre);
    if (v) return (ytdlpResolved = { ...item, version: v });
  }
  return null;
}

const ytdlpInstallHelp = () =>
  isTermux()
    ? 'yt-dlp belum terpasang. Di Termux jalankan: pkg install python ffmpeg && pip install -U "yt-dlp[default]"'
    : 'yt-dlp belum terpasang dan tidak bisa dipasang otomatis. Pasang manual: https://github.com/yt-dlp/yt-dlp#installation';

async function ytdlpInstall() {
  const asset = ytdlpAsset();
  if (!asset) throw new Error(ytdlpInstallHelp());
  ytdlpInstalling ??= (async () => {
    fs.mkdirSync(BIN_DIR, { recursive: true });
    const tmp = `${ytdlpLocalBin()}.download`;
    const res = await axios.get(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${asset}`, {
      responseType: 'arraybuffer',
      timeout: 300000,
      maxRedirects: 8
    });
    fs.writeFileSync(tmp, Buffer.from(res.data));
    fs.chmodSync(tmp, 0o755);
    fs.renameSync(tmp, ytdlpLocalBin());
    ytdlpResolved = null;
    const found = ytdlpFind();
    if (!found) throw new Error('File yt-dlp terunduh tetapi tidak bisa dijalankan di sistem ini.');
    return found;
  })().finally(() => { ytdlpInstalling = null; });
  return ytdlpInstalling;
}

async function ytdlpEnsure() {
  const found = ytdlpFind();
  if (found) return found;
  if (!ytdlpCfg().autoInstall) throw new Error(ytdlpInstallHelp());
  try {
    return await ytdlpInstall();
  } catch (err) {
    console.log('[YTMP4] gagal memasang yt-dlp otomatis:', err.message);
    throw new Error(err.message.startsWith('yt-dlp') ? err.message : `${ytdlpInstallHelp()} (Pemasangan otomatis gagal: ${err.code || err.message})`);
  }
}

function ytdlpJsRuntimeArgs() {
  if (jsArgs) return jsArgs;
  try { if (spawnSync('deno', ['--version']).status === 0) return (jsArgs = []); } catch {}
  const major = Number(process.versions.node.split('.')[0]);
  return (jsArgs = major >= 22 ? ['--js-runtimes', `node:${process.execPath}`] : []);
}

// antrian: maksimal 2 proses yt-dlp sekaligus
let ytdlpActive = 0;
const ytdlpWaiters = [];
async function ytdlpSlot() {
  if (ytdlpActive >= 2) await new Promise((r) => ytdlpWaiters.push(r));
  ytdlpActive++;
  return () => { ytdlpActive--; ytdlpWaiters.shift()?.(); };
}

function ytdlpExec(bin, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin.cmd, [...bin.pre, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    const timer = setTimeout(() => {
      p.kill('SIGKILL');
      reject(Object.assign(new Error('timeout'), { code: 'TIMEOUT', stderr: err }));
    }, timeoutMs);
    p.on('error', (e) => { clearTimeout(timer); reject(e); });
    p.on('close', (code) => {
      clearTimeout(timer);
      code === 0 ? resolve({ out, err }) : reject(Object.assign(new Error(`yt-dlp keluar dengan kode ${code}`), { code, stderr: err, stdout: out }));
    });
  });
}

function ytdlpExplain(e) {
  const s = `${e.stderr || ''}\n${e.stdout || ''}\n${e.message || ''}`;
  const c = ytdlpCfg();
  if (e.code === 'TIMEOUT') return 'Proses terlalu lama (lebih dari 5 menit). Coba video yang lebih pendek.';
  if (/not a bot|confirm you.?re not a bot|Sign in to confirm/i.test(s)) return 'YouTube meminta verifikasi login untuk IP server ini. Owner bisa menaruh cookies YouTube di bin/cookies.txt atau proxy di bin/proxy.txt.';
  if (/does not pass filter/i.test(s)) return `Durasi video melebihi batas ${c.maxMinutes} menit.`;
  if (/larger than max-filesize|File is larger/i.test(s)) return `Ukuran file melebihi batas ${cfg().maxMB} MB.`;
  if (/Private video|Video unavailable|has been removed|not available|members-only|Join this channel/i.test(s)) return 'Video tidak tersedia (privat, dihapus, atau dibatasi).';
  if (/confirm your age/i.test(s)) return 'Video dibatasi umur, butuh cookies akun untuk mengunduhnya.';
  if (/HTTP Error 429|Too Many Requests/i.test(s)) return 'Terlalu banyak permintaan ke server. Coba lagi beberapa menit lagi.';
  if (/ffmpeg|ffprobe/i.test(s) && /not found|not installed|Postprocessing/i.test(s)) return 'ffmpeg belum terpasang di server (sudo apt install ffmpeg).';
  if (/Unsupported URL/i.test(s)) return 'Link tidak didukung.';
  if (e.code === 'ENOENT') return ytdlpInstallHelp();
  console.log('[YTMP4] yt-dlp error tak dikenal:', s.slice(-600));
  return 'Gagal mengunduh lewat yt-dlp. Coba lagi nanti.';
}

function ytdlpCleanup(id) {
  try {
    for (const f of fs.readdirSync(os.tmpdir())) if (f.startsWith(id)) fs.rmSync(path.join(os.tmpdir(), f), { force: true });
  } catch {}
}

// -> { title, files: [{ file, ext }], cleanup }  (pemanggil wajib memanggil cleanup())
export async function ytdlpDownloadVideo(url, { height = 720 } = {}) {
  const ff = ffmpegBin();
  const H = Number(height) > 0 ? Number(height) : 720;
  const format = ff
    ? ['-f', `bv*[height<=${H}][ext=mp4]+ba[ext=m4a]/b[height<=${H}][ext=mp4]/b[ext=mp4]/b`, '--merge-output-format', 'mp4', ...(ff !== 'ffmpeg' ? ['--ffmpeg-location', ff] : [])]
    : ['-f', `b[height<=${H}][ext=mp4]/b[ext=mp4]/b`];
  return ytdlpFetch(url, format);
}

// -> { title, files: [{ file, ext }], cleanup }  (pemanggil wajib memanggil cleanup())
export async function ytdlpDownloadAudio(url) {
  const ff = ffmpegBin();
  const format = ff
    ? ['-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', '128K', ...(ff !== 'ffmpeg' ? ['--ffmpeg-location', ff] : [])]
    : ['-f', 'bestaudio[ext=m4a]/bestaudio'];
  return ytdlpFetch(url, format);
}

async function ytdlpFetch(url, format) {
  const bin = await ytdlpEnsure();
  const c = ytdlpCfg();
  const id = `xytdl-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
  const base = path.join(os.tmpdir(), id);
  const common = [
    '--no-playlist', '--no-warnings', '--no-mtime', '--socket-timeout', '20', '--retries', '2',
    '--max-filesize', `${cfg().maxMB}M`,
    '--match-filter', `duration<=?${c.maxMinutes * 60}`,
    '--print', 'after_move:%(title)s',
    ...format,
    ...(c.cookies ? ['--cookies', c.cookies] : []),
    ...(c.proxy ? ['--proxy', c.proxy] : []),
    '-o', `${base}-%(autonumber)s.%(ext)s`,
    '--', url
  ];
  // Saat YouTube menolak (bot-check), coba beberapa identitas klien sebelum menyerah
  const hasCookies = !!c.cookies && fs.existsSync(c.cookies);
  const strategies = hasCookies
    ? [[], ['--extractor-args', 'youtube:player_client=web_safari,mweb']]
    : [[], ['--extractor-args', 'youtube:player_client=tv,web_safari'], ['--extractor-args', 'youtube:player_client=default,-visionos'], ['--extractor-args', 'youtube:player_client=android_vr,tv']];
  const botCheck = /not a bot|confirm you.?re not a bot|Sign in to confirm/i;
  const run = async (extra) => {
    const args = ['--force-ipv4', ...extra, ...common];
    try {
      return await ytdlpExec(bin, [...ytdlpJsRuntimeArgs(), ...args], 300000);
    } catch (e) {
      // yt-dlp lama tidak mengenal --js-runtimes: ulangi tanpa opsi itu
      if (ytdlpJsRuntimeArgs().length && /no such option|unrecognized arguments|--js-runtimes/i.test(e.stderr || '')) return ytdlpExec(bin, args, 300000);
      throw e;
    }
  };

  const release = await ytdlpSlot();
  let out;
  try {
    let lastErr = null;
    for (let i = 0; i < strategies.length; i++) {
      try {
        out = await run(strategies[i]);
        lastErr = null;
        break;
      } catch (e) {
        lastErr = e;
        ytdlpCleanup(id);
        if (!botCheck.test(`${e.stderr || ''}${e.stdout || ''}`) || i === strategies.length - 1) break;
      }
    }
    if (lastErr) throw lastErr;
  } catch (e) {
    ytdlpCleanup(id);
    throw new Error(ytdlpExplain(e));
  } finally {
    release();
  }

  const files = fs.readdirSync(os.tmpdir())
    .filter((f) => f.startsWith(id) && !/\.(part|ytdl|temp)$/i.test(f))
    .sort()
    .map((f) => path.join(os.tmpdir(), f))
    .filter((f) => fs.statSync(f).size > 0);
  if (!files.length) {
    ytdlpCleanup(id);
    const log = `${out.out}\n${out.err}`;
    if (/does not pass filter/i.test(log)) throw new Error(`Durasi video melebihi batas ${c.maxMinutes} menit.`);
    if (/larger than max-filesize|File is larger/i.test(log)) throw new Error(`Ukuran file melebihi batas ${cfg().maxMB} MB.`);
    throw new Error('yt-dlp selesai tanpa menghasilkan file.');
  }
  const title = String(out.out).split('\n').map((s) => s.trim()).find(Boolean) || '';
  return { title, files: files.map((file) => ({ file, ext: path.extname(file).slice(1).toLowerCase() })), cleanup: () => ytdlpCleanup(id) };
}

// ---------- Fasad utama: unduh video YouTube lalu kirim ke chat ----------
export async function sendYoutubeVideo(sock, from, quoted, url, { caption } = {}) {
  const c = cfg();
  const fails = [];

  const sendUrl = async (u, title, { audioUrl } = {}) => {
    const { buffer } = await fetchBuffer(u);
    if (buffer.length < 10000) throw new Error('file terlalu kecil, kemungkinan bukan media');
    const info = inspect(buffer);
    if (info.type === 'invalid') throw new Error('berkas bukan media yang valid');
    if (info.type !== 'video') throw new Error('berkas bukan video');
    let data = buffer;
    // video tanpa suara + URL audio terpisah -> gabungkan
    if (info.hasAudio === false && audioUrl && hasFfmpeg()) {
      try {
        const au = (await fetchBuffer(audioUrl)).buffer;
        if (inspect(au).type === 'audio') data = await muxVideoAudio(buffer, au);
      } catch (e) {
        console.log('[YTMP4] gabung video+audio gagal:', e.message);
      }
    }
    const v = await toPlayableVideo(data);
    const name = safe(title).replace(/\.[a-z0-9]{2,4}$/i, '') || 'video';
    await sendVideoBuffer(sock, from, quoted, v.buffer, { filename: `${name}.${v.ext}`, caption });
    return 1;
  };

  // 1) cobalt milik owner
  if (c.cobalt.url) {
    try {
      const r = await cobaltOwner(url);
      return await sendUrl(r.url, r.title);
    } catch (err) {
      fails.push(`cobalt: ${err.message}`);
    }
  }

  // 2) semua mesin YouTube dicoba PARALEL; kandidat diambil sesuai siapa yang selesai duluan,
  //    kalau unduhannya gagal lanjut ke kandidat berikutnya
  const racers = [];
  if (c.scriptmind) racers.push(['scriptmind', async () => {
    const r = await scriptmindResolve(url);
    if (!r.video) throw new Error('tidak ada URL');
    return { url: r.video, title: r.title, audioUrl: r.hasSeparate ? r.audio : null };
  }]);
  if (c.ytultra) racers.push(['ytultra', async () => {
    const { title, medias } = await ytultraFetch(url);
    const m = ytultraPickVideo(medias);
    if (!m) throw new Error('tidak ada media cocok');
    return { url: m.url, title };
  }]);
  racers.push(['loaderto', async () => loadertoGet(url, '720')]);
  racers.push(['izuka', async () => izukaGet(url)]);

  const pending = new Map(racers.map(([label, fn]) => [
    label,
    withTimeout(Promise.resolve().then(fn), 30000).then((r) => ({ label, r }), (e) => ({ label, e }))
  ]));
  while (pending.size) {
    const got = await Promise.race(pending.values());
    pending.delete(got.label);
    if (got.e) { fails.push(`${got.label}: ${got.e.message}`); continue; }
    try {
      return await sendUrl(got.r.url, got.r.title, { audioUrl: got.r.audioUrl });
    } catch (err) {
      fails.push(`${got.label}: ${err.message}`);
    }
  }

  // 3) cobalt komunitas (jalan dari server lain, kebal blokir IP server bot)
  if (c.cobaltPool) {
    try {
      const r = await cobaltPoolResolve(url);
      await sendUrl(r.url, r.filename);
      console.log(`[YTMP4] berhasil lewat cobalt komunitas: ${r.instance}`);
      return 1;
    } catch (err) {
      fails.push(`cobalt: ${err.message}`);
    }
  }

  // 4) yt-dlp
  let res = null;
  let ytdlpError = null;
  try {
    res = await ytdlpDownloadVideo(url);
  } catch (err) {
    ytdlpError = err;
    console.log('[YTMP4] yt-dlp gagal:', err.message);
  }
  if (res) {
    try {
      const f = res.files.find((x) => x.ext === 'mp4') || res.files[0];
      const v = await toPlayableVideo(fs.readFileSync(f.file));
      await sendVideoBuffer(sock, from, quoted, v.buffer, { filename: `${safe(res.title) || 'video'}.${v.ext}`, caption });
      return 1;
    } finally {
      res.cleanup();
    }
  }

  // 5) penyedia cadangan Xeryuu (library/musicDownloader.js: Vreden, Ruhend, Distube, yt-dlp lokal).
  //    Memakai sumber yang berbeda dari mesin di atas, jadi masih bisa jalan saat semuanya diblokir.
  try {
    const lib = await import('./musicDownloader.js');
    const downloadYouTubeVideo = (lib.default || lib).downloadYouTubeVideo;
    if (typeof downloadYouTubeVideo !== 'function') throw new Error('downloadYouTubeVideo tidak tersedia');
    const media = await downloadYouTubeVideo(url);
    await sendVideoBuffer(sock, from, quoted, media.buffer, { filename: `${safe(media.title) || 'video'}.mp4`, caption });
    console.log('[YTMP4] berhasil lewat penyedia cadangan Xeryuu (musicDownloader)');
    return 1;
  } catch (err) {
    fails.push(`cadangan: ${err.message}`);
  }

  console.log('[YTMP4] semua mesin gagal:', fails.join(' | '));
  const detail = fails.length ? `\n\n_Detail: ${fails.map((f) => f.slice(0, 80)).join(' • ')}_` : '';
  throw new Error(`${ytdlpError?.message || 'Semua mesin unduh gagal.'}${detail}`);
}

// ======================================================================
// ---------- JALUR AUDIO (.play MP3) ----------
// Urutan: (1) cache WhatsApp dari API play  ->  (2) API ytplay2  ->  (3) mesin unduh:
// cobalt owner -> scriptmind / ytultra / savetube / loader.to (paralel) -> cobalt komunitas -> yt-dlp (+ cookies bin/cookies.txt)
// ======================================================================
const AUDIO_API = 'https://api.azbry.com';
const AUDIO_MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', ogg: 'audio/ogg; codecs=opus', wav: 'audio/wav' };
const errText = (e, n = 160) => String(e?.message || e?.code || e || 'gagal').replace(/\s+/g, ' ').trim().slice(0, n);

// ---------- Mesin: Savetube (audio) ----------
const SAVETUBE_KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex');
const YT_ID_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([\w-]{11})/;
const savetubeHttp = axios.create({
  timeout: 30000,
  headers: { 'content-type': 'application/json', origin: 'https://yt.savetube.me', 'user-agent': 'Mozilla/5.0 (Android 15; Mobile; SM-F958; rv:130.0) Gecko/130.0 Firefox/130.0' }
});

function savetubeDecrypt(b64) {
  const raw = Buffer.from(b64, 'base64');
  const d = crypto.createDecipheriv('aes-128-cbc', SAVETUBE_KEY, raw.subarray(0, 16));
  return JSON.parse(Buffer.concat([d.update(raw.subarray(16)), d.final()]).toString('utf8'));
}

export async function savetubeAudio(url, quality = '128') {
  const id = String(url).match(YT_ID_RE)?.[1];
  if (!id) throw new Error('ID video YouTube tidak terbaca');
  const { data: cdn } = await savetubeHttp.get('https://media.savetube.vip/api/random-cdn');
  if (!cdn?.cdn) throw new Error('server Savetube tidak tersedia');
  const info = savetubeDecrypt((await savetubeHttp.post(`https://${cdn.cdn}/v2/info`, { url: `https://www.youtube.com/watch?v=${id}` })).data.data);
  const dl = await savetubeHttp.post(`https://${cdn.cdn}/download`, { id, downloadType: 'audio', quality, key: info.key });
  const link = dl.data?.data?.downloadUrl;
  if (!link) throw new Error('link audio tidak ditemukan');
  return { title: info.title, url: link };
}

// ---------- Pemilih media audio dari ytultra ----------
export function ytultraPickAudio(medias) {
  const usable = (medias || []).filter((m) => m && typeof m.url === 'string' && /^https?:\/\//.test(m.url));
  const list = usable.filter(isAudioMedia);
  if (!list.length) return null;
  const rank = (m) => (extOf(m) === 'mp3' ? 0 : extOf(m) === 'm4a' ? 1 : 2);
  return list.sort((a, b) => rank(a) - rank(b) || (Number(b.bitrate) || 0) - (Number(a.bitrate) || 0))[0];
}

// Kenali format asli dari isi file; WebM/Ogg/WAV diubah ke MP3 bila ffmpeg tersedia.
export async function toPlayableAudio(buffer) {
  const t = sniff(buffer);
  if (t === 'mp3' || t === 'm4a' || t === 'mp4') return { buffer, mime: AUDIO_MIME[t], ext: t === 'mp3' ? 'mp3' : 'm4a' };
  if (hasFfmpeg()) {
    try {
      const out = await ffmpegRun([buffer], 'mp3', ([i], o) => ['-i', i, '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', o], 120000);
      if (out.length > 5000) return { buffer: out, mime: 'audio/mpeg', ext: 'mp3' };
    } catch (e) {
      console.log('[PLAY] konversi audio gagal:', e.message);
    }
  }
  return { buffer, mime: AUDIO_MIME[t] || 'audio/mpeg', ext: t === 'unknown' ? 'mp3' : t };
}

// ---------- API ytplay2 ----------
function findAudioUrl(data, depth = 0) {
  if (!data || depth > 6) return null;
  if (typeof data === 'string') {
    return /^https?:\/\/.+/i.test(data) && /\.(mp3|m4a|aac|ogg|opus|wav)(\?|#|$)/i.test(data) ? data : null;
  }
  if (Array.isArray(data)) {
    for (const item of data) {
      const found = findAudioUrl(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof data !== 'object') return null;
  for (const key of ['download', 'downloadUrl', 'audioUrl', 'audio_url', 'url', 'link', 'mp3']) {
    if (data[key]) {
      const value = data[key];
      if (typeof value === 'string' && /^https?:\/\//i.test(value)) return value;
      const found = findAudioUrl(value, depth + 1);
      if (found) return found;
    }
  }
  for (const value of Object.values(data)) {
    const found = findAudioUrl(value, depth + 1);
    if (found) return found;
  }
  return null;
}

async function getYtplayAudio(audioUrl) {
  const response = await axios.get(audioUrl, {
    responseType: 'arraybuffer',
    timeout: 120000,
    maxRedirects: 5,
    headers: { 'User-Agent': 'Mozilla/5.0', Accept: '*/*' },
    validateStatus: (status) => status >= 200 && status < 300
  });
  const buffer = Buffer.from(response.data);
  const type = String(response.headers?.['content-type'] || '').toLowerCase();
  if (buffer.length < 100 * 1024 || type.includes('text/html') || type.includes('application/json')) {
    throw new Error('file audio kosong, kecil, atau berupa respons error');
  }
  if (sniff(buffer) === 'unknown' && !type.startsWith('audio/')) throw new Error('format file bukan audio yang dikenali');
  return buffer;
}

// -> { buffer, mime, ext, title, provider }. Melempar Error berisi rincian kegagalan tiap jalur.
export async function fetchYoutubeAudio(url, { title = '' } = {}) {
  const c = cfg();
  const fails = [];

  const finish = async (buffer, name, provider) => {
    const a = await toPlayableAudio(buffer);
    return { buffer: a.buffer, mime: a.mime, ext: a.ext, title: safe(name) || safe(title), provider };
  };
  const grab = async (u, name, provider) => {
    const { buffer } = await fetchBuffer(u);
    if (buffer.length < 10000) throw new Error('file terlalu kecil, kemungkinan bukan media');
    if (inspect(buffer).type === 'invalid') throw new Error('berkas bukan media yang valid');
    return finish(buffer, name, provider);
  };

  // 1) API ytplay2
  try {
    const result = await axios.get(`${AUDIO_API}/api/download/ytplay2`, { params: { q: url }, timeout: 120000, headers: { 'User-Agent': 'Mozilla/5.0' } });
    const data = result.data;
    if (data?.status === false) throw new Error(data.message || 'API downloader gagal');
    const audioUrl = findAudioUrl(data);
    if (!audioUrl) {
      console.log('[PLAY] Struktur respons API:', String(JSON.stringify(data)).slice(0, 1500));
      throw new Error('API tidak memberikan URL audio yang dikenali');
    }
    return await finish(await getYtplayAudio(audioUrl), title, 'ytplay2');
  } catch (err) {
    fails.push(`ytplay2: ${errText(err)}`);
    console.log('[PLAY] ytplay2 gagal, lanjut ke mesin unduh:', errText(err));
  }

  // 2) cobalt milik owner
  if (c.cobalt.url) {
    try {
      const r = await cobaltOwner(url, { audio: true });
      return await grab(r.url, r.title, 'cobalt');
    } catch (err) {
      fails.push(`cobalt: ${errText(err)}`);
    }
  }

  // 3) semua mesin YouTube dicoba PARALEL; kandidat diambil sesuai siapa yang selesai duluan,
  //    kalau unduhannya gagal lanjut ke kandidat berikutnya
  const racers = [];
  if (c.scriptmind) racers.push(['scriptmind', async () => {
    const r = await scriptmindResolve(url);
    if (!r.audio) throw new Error('tidak ada URL');
    return { url: r.audio, title: r.title };
  }]);
  if (c.ytultra) racers.push(['ytultra', async () => {
    const { title: t, medias } = await ytultraFetch(url);
    const m = ytultraPickAudio(medias);
    if (!m) throw new Error('tidak ada media cocok');
    return { url: m.url, title: t };
  }]);
  racers.push(['savetube', async () => savetubeAudio(url)]);
  racers.push(['loaderto', async () => loadertoGet(url, 'mp3')]);

  const pending = new Map(racers.map(([label, fn]) => [
    label,
    withTimeout(Promise.resolve().then(fn), 30000).then((r) => ({ label, r }), (e) => ({ label, e }))
  ]));
  while (pending.size) {
    const got = await Promise.race(pending.values());
    pending.delete(got.label);
    if (got.e) { fails.push(`${got.label}: ${errText(got.e)}`); continue; }
    try {
      return await grab(got.r.url, got.r.title, got.label);
    } catch (err) {
      fails.push(`${got.label}: ${errText(err)}`);
    }
  }

  // 4) cobalt komunitas (jalan dari server lain, kebal blokir IP server bot)
  if (c.cobaltPool) {
    try {
      const r = await cobaltPoolResolve(url, { audio: true });
      return await grab(r.url, r.filename, `cobalt komunitas (${r.instance})`);
    } catch (err) {
      fails.push(`cobalt komunitas: ${errText(err)}`);
    }
  }

  // 5) yt-dlp (memakai bin/cookies.txt bila ada)
  let res = null;
  try {
    res = await ytdlpDownloadAudio(url);
  } catch (err) {
    fails.push(`yt-dlp: ${errText(err, 260)}`);
    console.log('[PLAY] yt-dlp gagal:', errText(err, 400));
  }
  if (res) {
    try {
      const f = res.files.find((x) => ['mp3', 'm4a', 'opus', 'ogg', 'webm', 'aac'].includes(x.ext)) || res.files[0];
      return await finish(fs.readFileSync(f.file), res.title, 'yt-dlp');
    } catch (err) {
      fails.push(`yt-dlp: ${errText(err)}`);
    } finally {
      res.cleanup();
    }
  }

  console.log('[PLAY] semua jalur audio gagal:', fails.join(' | '));
  throw new Error(`Semua jalur unduh audio gagal:\n${fails.map((f) => `• ${f}`).join('\n')}`);
}

// ---------- Fasad: cari cache WhatsApp, kalau tidak ada unduh lalu kirim ----------
export async function sendYoutubeAudio(sock, from, quoted, track = {}) {
  const url = String(track.url || '');
  const title = String(track.title || '');
  const q = quoted ? { quoted } : undefined;

  // 1) cache WhatsApp
  if (title) {
    try {
      const cached = await axios.get(`${AUDIO_API}/api/cache/playrelay`, { params: { q: title }, timeout: 20000 });
      if (cached.data?.content && typeof cached.data.content === 'object') {
        await sock.relayMessage(from, cached.data.content, {});
        return { provider: 'cache WhatsApp' };
      }
    } catch (err) {
      console.log('[PLAY] Cache tidak tersedia:', errText(err));
    }
  }

  // 2-3) ytplay2 + mesin unduh
  const media = await fetchYoutubeAudio(url, { title });
  const name = safe(media.title || title).replace(/\.[a-z0-9]{2,4}$/i, '') || 'audio';
  const fileName = `${name}.${media.ext}`;
  if (media.buffer.length > WA_VIDEO_LIMIT) {
    await sock.sendMessage(from, { document: media.buffer, mimetype: media.mime, fileName }, q);
  } else {
    await sock.sendMessage(from, { audio: media.buffer, mimetype: media.mime, fileName, ptt: false }, q);
  }
  return { provider: media.provider };
}

export default sendYoutubeVideo;
