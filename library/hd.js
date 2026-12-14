import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as osModule from "os";
import * as pathModule from "path";
import * as sharpModule from "sharp";
import * as childProcessModule from "child_process";
import * as axiosModule from "axios";
import * as cheerioModule from "cheerio";
import * as formDataModule from "form-data";
import * as cryptoModule from "node:crypto";
const getFFmpegPath = () => globalThis.sharedServices.getFFmpegPath();
const getFFprobePath = () => globalThis.sharedServices.getFFprobePath();
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

'use strict';

const fs = (fsModule.default ?? fsModule);
const os = (osModule.default ?? osModule);
const path = (pathModule.default ?? pathModule);
const sharp = (sharpModule.default ?? sharpModule);
const { spawn, spawnSync } = (childProcessModule.default ?? childProcessModule);
const axios = (axiosModule.default ?? axiosModule);
const cheerio = (cheerioModule.default ?? cheerioModule);
const FormData = (formDataModule.default ?? formDataModule);
const crypto = (cryptoModule.default ?? cryptoModule);

const MAX_IMAGE_BYTES = 18 * 1024 * 1024;
const MAX_IMAGE_OUTPUT_BYTES = 18 * 1024 * 1024;
const MAX_IMAGE_PROCESS_BYTES = 64 * 1024 * 1024;
const MAX_VIDEO_BYTES = 42 * 1024 * 1024;
const MAX_VIDEO_OUTPUT_BYTES = 64 * 1024 * 1024;

function pickFfmpeg() {
  return getFFmpegPath();
}

function pickFfprobe() {
  return getFFprobePath();
}

function getVideo2xBinary() {
  const candidates = [
    process.env.VIDEO2X_BIN,
    path.join(__dirname, 'bin', 'video2x'),
    path.join(__dirname, '..', 'bin', 'video2x'),
    '/usr/local/bin/video2x',
    '/usr/bin/video2x',
    'video2x'
  ].map(value => String(value || '').trim()).filter(Boolean);
  for (const candidate of candidates) {
    if (candidate.includes(path.sep)) {
      try {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
      } catch (error) {}
      continue;
    }
    const found = spawnSync('which', [candidate], { encoding: 'utf8', timeout: 3000 });
    if (found.status === 0 && found.stdout.trim()) return found.stdout.trim();
  }
  return null;
}

function probeVideoDimensions(inputPath) {
  const probe = spawnSync(pickFfprobe(), [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', inputPath
  ], { encoding: 'utf8', timeout: 8000, maxBuffer: 1024 * 1024 });
  if (probe.error || probe.status !== 0) return null;
  try {
    const stream = JSON.parse(probe.stdout || '{}')?.streams?.[0];
    const width = Number(stream?.width);
    const height = Number(stream?.height);
    return width > 0 && height > 0 ? { width, height } : null;
  } catch (error) { return null; }
}

function runProcess(executable, args, timeoutMs = 180000) {
  return new Promise((resolve, reject) => {
    let child;
    let stderr = '';
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error); else resolve();
    };
    const timer = setTimeout(() => {
      try { child?.kill('SIGKILL'); } catch (error) {}
      finish(new Error('Proses enhancement melewati batas waktu. Coba video lebih pendek atau resolusi lebih rendah.'));
    }, timeoutMs);
    try {
      child = spawn(executable, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    } catch (error) {
      finish(error);
      return;
    }
    child.stderr.on('data', chunk => {
      if (stderr.length < 12000) stderr += chunk.toString().slice(0, 12000 - stderr.length);
    });
    child.on('error', error => finish(new Error(`Gagal menjalankan tool HD: ${error.message}`)));
    child.on('close', code => code === 0
      ? finish()
      : finish(new Error(`Tool HD gagal (kode ${code}). ${stderr.trim().slice(-1200)}`)));
  });
}

async function validateImage(buffer, maxBytes = MAX_IMAGE_BYTES) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Gambar kosong atau tidak bisa dibaca.');
  if (buffer.length > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`Ukuran gambar terlalu besar. Maksimal ${maxMb} MB.`);
  }
  const metadata = await sharp(buffer, { failOn: 'none' }).metadata();
  if (!metadata.width || !metadata.height || !['jpeg', 'png', 'webp', 'tiff', 'gif', 'avif'].includes(metadata.format)) {
    throw new Error('Format gambar tidak didukung. Gunakan JPG, PNG, atau WebP.');
  }
  return metadata;
}

async function encodeJpegWithinLimit(buffer) {
  const metadata = await sharp(buffer, { failOn: 'none' }).metadata();
  if (!metadata.width || !metadata.height) throw new Error('Ukuran hasil gambar tidak valid.');
  if (metadata.format === 'jpeg' && buffer.length <= MAX_IMAGE_OUTPUT_BYTES) {
    return { buffer, scaleFactor: 1 };
  }

  const scales = [1, 0.92, 0.84, 0.76, 0.68, 0.60, 0.52];
  const qualities = [92, 88, 84, 80, 76];
  for (const scaleFactor of scales) {
    for (const quality of qualities) {
      let image = sharp(buffer, { failOn: 'none' }).rotate();
      if (scaleFactor < 1) {
        image = image.resize({
          width: Math.max(1, Math.round(metadata.width * scaleFactor)),
          height: Math.max(1, Math.round(metadata.height * scaleFactor)),
          fit: 'inside', withoutEnlargement: true, kernel: 'lanczos3'
        });
      }
      const encoded = await image.jpeg({ quality, mozjpeg: true }).toBuffer();
      if (encoded.length <= MAX_IMAGE_OUTPUT_BYTES) return { buffer: encoded, scaleFactor };
    }
  }
  throw new Error('Hasil foto HD terlalu besar untuk dikirim dengan aman. Coba foto sumber yang lebih kecil.');
}

// ─────────────────────────────────────────────────────────────────────────────
// ALUR HD FOTO — upscaler AI online: iLoveIMG (utama) → Remini (cadangan).
//   Skala 2x / 4x. Hasil asli dari server upscaler (bukan sekadar resize),
//   dikirim sebagai DOKUMEN agar WhatsApp tidak mengkompres ulang.
// ─────────────────────────────────────────────────────────────────────────────
const nativeFetch = globalThis.fetch;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function iloveToken() {
  const html = await axios.get('https://www.iloveimg.com/upscale-image', { timeout: 30000 });
  const $ = cheerio.load(html.data);
  const script = $('script')
    .filter((i, el) => ($(el).html() || '').includes('ilovepdfConfig ='))
    .html();
  const json = JSON.parse(script.split('ilovepdfConfig = ')[1].split(';')[0]);
  const csrf = $('meta[name="csrf-token"]').attr('content');
  return { token: json.token, csrf };
}

async function iloveUpscale(buffer, scale = 4) {
  const { token, csrf } = await iloveToken();
  const servers = [
    'api1g', 'api2g', 'api3g', 'api8g', 'api9g', 'api10g', 'api11g',
    'api12g', 'api13g', 'api14g', 'api15g', 'api16g', 'api17g', 'api18g',
    'api19g', 'api20g', 'api21g', 'api22g', 'api24g', 'api25g'
  ];
  const server = servers[Math.floor(Math.random() * servers.length)];
  const task = 'r68zl88mq72xq94j2d5p66bn2z9lrbx20njsbw2qsAvgmzr11lvfhAx9kl87pp6yqgx7c8vg7sfbqnrr42qb16v0gj8jl5s0kq1kgp26mdyjjspd8c5A2wk8b4Adbm6vf5tpwbqlqdr8A9tfn7vbqvy28ylphlxdl379psxpd8r70nzs3sk1';
  const headers = {
    Authorization: 'Bearer ' + token,
    Origin: 'https://www.iloveimg.com/',
    Cookie: '_csrf=' + csrf,
    'User-Agent': 'Mozilla/5.0'
  };

  const upForm = new FormData();
  upForm.append('name', 'image.jpg');
  upForm.append('chunk', '0');
  upForm.append('chunks', '1');
  upForm.append('task', task);
  upForm.append('preview', '1');
  upForm.append('file', buffer, 'image.jpg');
  const upload = await axios.post(`https://${server}.iloveimg.com/v1/upload`, upForm, {
    headers: { ...headers, ...upForm.getHeaders() },
    maxBodyLength: Infinity, maxContentLength: Infinity, timeout: 120000
  });

  const form = new FormData();
  form.append('task', task);
  form.append('server_filename', upload.data.server_filename);
  form.append('scale', scale);
  const res = await axios.post(`https://${server}.iloveimg.com/v1/upscale`, form, {
    headers: { ...headers, ...form.getHeaders() },
    responseType: 'arraybuffer', maxContentLength: Infinity, timeout: 180000
  });
  return Buffer.from(res.data);
}

const REMINI_API = 'https://a.android.api.remini.ai/v1/mobile';
const REMINI_ORACLE = 'https://api.remini.ai/v1/mobile/oracle';

function reminiDeviceIds() {
  const a = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  return {
    android_id: a,
    aaid: crypto.randomUUID(),
    backup_persistent_id: a + '_com.bigwinepot.nwdn.international',
    non_backup_persistent_id: crypto.randomUUID()
  };
}

let reminiDevice = reminiDeviceIds();
let reminiToken = null;

function reminiBaseHeaders(extra) {
  return {
    'bsp-id': 'com.bigwinepot.nwdn.international.android',
    'build-number': '202514479', 'build-version': '3.7.1020',
    'country': 'US', 'device-manufacturer': 'Samsung', 'device-model': 'SM-G998B',
    'device-type': '6.8', 'language': 'en', 'locale': 'en_US',
    'os-version': '33', 'platform': 'Android', 'timezone': 'America/New_York',
    'android-id': reminiDevice.android_id, 'aaid': reminiDevice.aaid,
    'accept-encoding': 'gzip', 'user-agent': 'okhttp/4.12.0',
    ...(extra || {})
  };
}

function reminiAuthHeaders(extra) {
  const headers = reminiBaseHeaders(extra);
  if (reminiToken) headers['identity-token'] = reminiToken;
  return headers;
}

async function reminiAuth() {
  reminiDevice = reminiDeviceIds();
  const res = await nativeFetch(REMINI_ORACLE + '/setup', {
    headers: reminiBaseHeaders({
      'first-install-timestamp': Math.floor(Date.now() / 1000) + 'E9',
      'backup-persistent-id': reminiDevice.backup_persistent_id,
      'non-backup-persistent-id': reminiDevice.non_backup_persistent_id,
      'environment': 'Production', 'settings-response-version': 'v2',
      'is-app-running-in-background': 'false', 'is-old-user': 'true',
      'app-set-id': 'd44bd45a-a45d-4470-9674-7348a8e3fb71'
    })
  });
  const data = await res.json();
  reminiToken = data.settings.__identity__.token;
  if (!reminiToken) throw new Error('Token Remini tidak ditemukan');
  await nativeFetch(REMINI_API + '/users/@me', { headers: reminiAuthHeaders() });
}

async function reminiEnhance(buffer) {
  await reminiAuth();
  const md5 = crypto.createHash('md5').update(buffer).digest('base64');

  const meta = { size: buffer.length };
  try {
    const info = await sharp(buffer, { failOn: 'none' }).metadata();
    meta.width = info.width;
    meta.height = info.height;
  } catch (error) {}

  const taskRes = await nativeFetch(REMINI_API + '/tasks', {
    method: 'POST',
    headers: reminiAuthHeaders({ 'content-type': 'application/json; charset=UTF-8' }),
    body: JSON.stringify({
      image_content_type: 'image/jpeg',
      image_md5: md5,
      feature: { type: 'enhance', models: [] },
      metadata: meta,
      options: { high_quality_output: false, save_input: true }
    })
  });
  const task = await taskRes.json();
  if (!task.task_id || !task.upload_url || !task.upload_headers) throw new Error('Task Remini tidak lengkap');

  await nativeFetch(task.upload_url, {
    method: 'PUT',
    headers: { ...task.upload_headers, 'Content-Length': buffer.length.toString(), 'User-Agent': 'okhttp/4.12.0' },
    body: buffer
  });

  await nativeFetch(REMINI_API + '/tasks/' + task.task_id + '/process', {
    method: 'POST',
    headers: reminiAuthHeaders({ 'content-length': '0' })
  });

  let cdnUrl = null;
  for (let i = 0; i < 40; i++) {
    await wait(5000);
    const pollRes = await nativeFetch(REMINI_API + '/tasks/' + task.task_id, { headers: reminiAuthHeaders() });
    const poll = await pollRes.json();
    if (poll.status === 'completed') {
      const outs = poll.result && poll.result.outputs;
      if (outs && Array.isArray(outs) && outs[0] && outs[0].url) cdnUrl = outs[0].url;
      break;
    }
    if (poll.status === 'failed' || poll.status === 'error') throw new Error('Task Remini gagal');
  }

  if (!cdnUrl) throw new Error('Remini tidak mengembalikan hasil');
  const final = await axios.get(cdnUrl, { responseType: 'arraybuffer', timeout: 120000 });
  return Buffer.from(final.data);
}

async function enhanceImage(buffer, scale = 2) {
  const requested = Number(scale);
  if (![2, 4].includes(requested)) throw new Error('Skala gambar harus 2x atau 4x.');
  const sourceMeta = await validateImage(buffer);

  let output = null;
  let provider = '';
  const failures = [];
  try {
    output = await iloveUpscale(buffer, requested);
    provider = `iLoveIMG AI Upscale ${requested}x`;
  } catch (error) {
    failures.push(`iLoveIMG: ${error?.message || error}`);
    console.error('[HD] iLoveIMG gagal, pindah ke Remini:', error?.message || error);
  }
  if (!Buffer.isBuffer(output) || !output.length) {
    try {
      output = await reminiEnhance(buffer);
      provider = 'Remini AI Enhance';
    } catch (error) {
      failures.push(`Remini: ${error?.message || error}`);
      console.error('[HD] Remini gagal:', error?.message || error);
    }
  }
  if (!Buffer.isBuffer(output) || !output.length) {
    throw new Error(`Semua server HD gagal. ${failures.join(' | ').slice(0, 300)}`);
  }

  const info = await sharp(output, { failOn: 'none' }).metadata();
  if (!info.width || !info.height) throw new Error('Hasil HD dari server tidak valid.');
  const srcW = sourceMeta.width;
  const srcH = sourceMeta.height;
  const ext = info.format === 'jpeg' ? 'jpg' : (info.format || 'png');
  return {
    buffer: output,
    mimetype: info.format === 'jpeg' ? 'image/jpeg' : `image/${info.format || 'png'}`,
    ext,
    provider,
    scale: Number((info.width / srcW).toFixed(2)),
    width: info.width,
    height: info.height,
    source: { width: srcW, height: srcH },
  };
}

async function remini(buffer, mode = 'enhance') {
  const result = await enhanceImage(buffer, 2);
  return result.buffer;
}

async function enhanceVideo(buffer, resolution = '1080', options = {}) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Video kosong atau gagal diunduh.');
  if (buffer.length > MAX_VIDEO_BYTES) throw new Error('Ukuran video terlalu besar. Maksimal 42 MB.');
  const resolutionMap = { '720': 720, '1080': 1080, '2k': 1440, '1440': 1440, '4k': 2160, '2160': 2160 };
  let target = resolutionMap[String(resolution).toLowerCase()] || 1080;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'xeryuu-hdvideo-'));
  const inputPath = path.join(workDir, 'input.mp4');
  const outputPath = path.join(workDir, 'hd-output.mp4');
  try {
    fs.writeFileSync(inputPath, buffer);
    const executable = pickFfmpeg();

    const scale = Number(options?.scale);
    if (scale === 2 || scale === 4) {
      const source = probeVideoDimensions(inputPath);
      if (source) {
        const shortSide = Math.min(source.width, source.height);
        target = Math.min(2160, Math.max(2, Math.round((shortSide * scale) / 2) * 2));
      } else {
        target = scale === 4 ? 2160 : 1080;
      }
    }

    const video2x = getVideo2xBinary();
    const dimensions = video2x ? probeVideoDimensions(inputPath) : null;
    if (video2x && dimensions) {
      const sourceAxis = dimensions.width >= dimensions.height ? dimensions.height : dimensions.width;
      const neededScale = target / Math.max(1, sourceAxis);
      const aiScale = neededScale >= 3.25 ? 4 : 2;
      const aiPath = path.join(workDir, 'video2x-ai.mp4');
      try {
        await runProcess(video2x, [
          '-i', inputPath, '-o', aiPath,
          '-p', 'realesrgan', '-s', String(aiScale), '--realesrgan-model', 'realesrgan-plus',
          '-e', 'crf=18', '-e', 'preset=veryfast'
        ], 240000);
        const aiStat = fs.statSync(aiPath);
        if (!aiStat.size || aiStat.size > 160 * 1024 * 1024) {
          throw new Error('File sementara Video2X kosong atau terlalu besar.');
        }
        const aiScaleFilter = `scale=w='if(gte(iw\\,ih)\\,-2\\,${target})':h='if(gte(iw\\,ih)\\,${target}\\,-2)':flags=lanczos`;
        const aiFilter = `${aiScaleFilter},hqdn3d=0.45:0.45:1.2:1.2,eq=contrast=1.035:saturation=1.06:brightness=0.002,unsharp=5:5:0.30:3:3:0.05,format=yuv420p`;
        await runProcess(executable, [
          '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2', '-i', aiPath,
          '-map', '0:v:0', '-map', '0:a?', '-vf', aiFilter,
          '-c:v', 'libx264', '-preset', 'fast', '-crf', '19',
          '-maxrate', target >= 1440 ? '12M' : '8M', '-bufsize', target >= 1440 ? '24M' : '16M',
          '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', outputPath
        ], 180000);
        const aiFinalStat = fs.statSync(outputPath);
        if (!aiFinalStat.size) throw new Error('FFmpeg gagal merapikan hasil Video2X.');
        if (aiFinalStat.size > MAX_VIDEO_OUTPUT_BYTES) throw new Error('Ukuran hasil AI melebihi 64 MB.');
        return { buffer: fs.readFileSync(outputPath), provider: 'Video2X + Real-ESRGAN AI (lokal)', resolution: target };
      } catch (aiError) {
        console.error('[HD VIDEO2X AI]', aiError?.message || aiError);
        try { fs.rmSync(aiPath, { force: true }); } catch (error) {}
        try { fs.rmSync(outputPath, { force: true }); } catch (error) {}
      }
    }

    const scaleFilter = `scale=w='if(gte(iw\\,ih)\\,-2\\,${target})':h='if(gte(iw\\,ih)\\,${target}\\,-2)':flags=lanczos`;
    const filter = `${scaleFilter},hqdn3d=1.2:1.2:3:3,eq=contrast=1.055:saturation=1.08:brightness=0.003,unsharp=5:5:0.55:3:3:0.10,format=yuv420p`;
    const args = [
      '-hide_banner', '-loglevel', 'error', '-y', '-threads', '2', '-i', inputPath,
      '-map', '0:v:0', '-map', '0:a?', '-vf', filter,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '19',
      '-maxrate', target >= 1440 ? '12M' : '8M', '-bufsize', target >= 1440 ? '24M' : '16M',
      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', outputPath
    ];
    await runProcess(executable, args, 180000);
    const stat = fs.statSync(outputPath);
    if (!stat.size) throw new Error('FFmpeg menghasilkan file kosong.');
    if (stat.size > MAX_VIDEO_OUTPUT_BYTES) throw new Error('Ukuran video hasil melebihi 64 MB. Coba resolusi 720 atau video yang lebih pendek.');
    return { buffer: fs.readFileSync(outputPath), provider: 'FFmpeg lokal (denoise + sharpen + upscale)', resolution: target };
  } finally {
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (error) {}
  }
}

export default { enhanceImage, enhanceVideo, remini };
