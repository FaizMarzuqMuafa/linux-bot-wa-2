// .amrender — versi CJS, alurnya di-port dari base ESM (load -> media <index> -> audio -> quality -> go)
//
// PRASYARAT:
// - @sparticuz/chromium + puppeteer-core udah kepasang (bot ini jalan di Pterodactyl/Linux,
//   jadi TIDAK butuh Steel.dev/CDP remote kayak versi ESM).
// - ffmpeg-static kepasang (buat gabungin audio ke video hasil render).
// - axios kepasang.
//
// CARA PAKAI:
//   .amrender load <link_preset>
//   .amrender media <index>  (reply gambar/video)
//   .amrender media <index> <url>
//   .amrender audio <link>
//   .amrender audio  (reply audio/voice note)
//   .amrender quality <res> <fps> [quality]
//   .amrender go
//   .amrender cancel
//   .amrender queue
//   .amrender <link>[|link_audio][|res][|fps][|quality]

const fs = require('fs');
const path = require('path');
const os = require('os');
const axios = require('axios');
const ffmpegPath = require('ffmpeg-static');
const { execFile } = require('child_process');

// @sparticuz/chromium dekompres binary ke os.tmpdir() saat runtime.
// /tmp di container cuma tmpfs kecil (100M), jadi arahkan TMPDIR ke volume utama
// SEBELUM chromium.executablePath() dipanggil.
const TMP_DIR = path.join(os.homedir(), 'tmp');
try {
    fs.mkdirSync(TMP_DIR, { recursive: true });
} catch (_) {}
process.env.TMPDIR = TMP_DIR;

const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium');

const AM_PLAYER_URL = 'https://am.zervida.my.id/runtime/preset.html';

const DEFAULT_RENDER_RESOLUTION = 1080;
const DEFAULT_RENDER_FPS = 60;
const DEFAULT_RENDER_QUALITY = 'high';

// Render berat bisa makan puluhan menit, jadi timeout protokol dilonggarin.
const PROTOCOL_TIMEOUT_MS = 45 * 60 * 1000; // 45 menit

const MAX_UPLOAD_RETRIES = 3;

// Reuse satu instance browser biar nggak berat spawn Chromium tiap render/sesi.
let browserPromise = null;
async function getBrowser() {
    if (!browserPromise) {
        browserPromise = puppeteer
            .launch({
                args: [
                    // --single-process bawaan @sparticuz bikin fetch(blob:) besar gampang ERR_ABORTED
                    ...chromium.args.filter((a) => a !== '--single-process'),
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                ],
                defaultViewport: chromium.defaultViewport,
                executablePath: await chromium.executablePath(),
                headless: chromium.headless,
                protocolTimeout: PROTOCOL_TIMEOUT_MS,
            })
            .catch((err) => {
                browserPromise = null; // biar bisa dicoba lagi kalau launch gagal
                throw err;
            });
    }
    return browserPromise;
}

// ============================================================
// State global: sesi per (chat, sender) + antrian render
// ============================================================
if (!global.__amrender) {
    global.__amrender = { busy: false, queue: [], sessions: {} };
}
const state = global.__amrender;

function sessKey(m) {
    return `${m.chat}:${m.sender}`;
}

function box(title, lines) {
    return `╭┈┈⬡ *${title}* ⬡\n${lines.map((l) => `┊ ${l}`).join('\n')}\n╰┈┈┈┈┈┈┈┈⬡`;
}

// Selalu ambil socket TERBARU (bot bisa reconnect selama render berlangsung).
function getLiveSock(fallbackSock) {
    try {
        const { getSocket } = require('../../src/connection');
        return getSocket() || fallbackSock;
    } catch (_) {
        return fallbackSock;
    }
}

async function react(sock, m, emoji) {
    try {
        await getLiveSock(sock).sendMessage(m.chat, { react: { text: emoji, key: m.key } });
    } catch (_) {}
}

async function reply(sock, m, text) {
    return getLiveSock(sock).sendMessage(m.chat, { text }, { quoted: m });
}

// ============================================================
// Validasi link
// ============================================================
function validatePresetLink(link) {
    if (!link) return { valid: false, reason: 'Link preset-nya kosong nih, Kak~' };
    const patterns = [
        /^https?:\/\/alight\.link\//i,
        /^https?:\/\/(www\.)?alightcreative\.com\/am\/share\//i,
        /^https?:\/\/(www\.)?drive\.google\.com\/file\/d\//i,
        /^https?:\/\/.+\.xml(\?.*)?$/i,
    ];
    const ok = patterns.some((re) => re.test(link.trim()));
    return ok
        ? { valid: true }
        : { valid: false, reason: 'Format link preset-nya gak いつき～なかの✨ kenal (dukung alight.link, alightcreative.com/am/share, Drive .xml, atau direct .xml).' };
}

function validateAudioLink(link) {
    if (!link) return { valid: true };
    const patterns = [
        /^https?:\/\/(www\.)?tiktok\.com\//i,
        /^https?:\/\/(www\.)?drive\.google\.com\/file\/d\//i,
        /^https?:\/\/.+\.(mp3|wav|m4a|ogg)(\?.*)?$/i,
    ];
    const ok = patterns.some((re) => re.test(link.trim()));
    return ok ? { valid: true } : { valid: false, reason: 'Format link audio-nya gak いつき～なかの✨ kenal (dukung TikTok, Drive, atau direct mp3/wav/m4a/ogg).' };
}

// ============================================================
// Download helper — URL biasa, Google Drive, atau TikTok (audio doang)
// ============================================================
function extractGDriveId(url) {
    const m1 = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (m1) return m1[1];
    const m2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m2) return m2[1];
    return null;
}

function isGDriveLink(url) {
    return /drive\.google\.com/i.test(url);
}

function isTikTokLink(url) {
    return /tiktok\.com\//i.test(url);
}

async function downloadGoogleDrive(url) {
    const id = extractGDriveId(url);
    if (!id) throw new Error('Link Google Drive-nya gak valid, ID file gak ketemu.');

    const directUrl = `https://drive.google.com/uc?export=download&id=${id}`;
    let res = await axios.get(directUrl, { responseType: 'arraybuffer', timeout: 60000 });

    const contentType = res.headers['content-type'] || '';
    if (contentType.includes('text/html')) {
        const html = Buffer.from(res.data).toString('utf8');
        const match = html.match(/confirm=([0-9A-Za-z_-]+)/);
        if (!match) throw new Error('Gagal download dari Google Drive (kena halaman verifikasi tapi token confirm gak ketemu).');
        const confirmUrl = `https://drive.google.com/uc?export=download&confirm=${match[1]}&id=${id}`;
        res = await axios.get(confirmUrl, { responseType: 'arraybuffer', timeout: 60000 });
    }

    return { buffer: Buffer.from(res.data), contentType: res.headers['content-type'] || '' };
}

async function downloadDirectUrl(url) {
    const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000 });
    return { buffer: Buffer.from(res.data), contentType: res.headers['content-type'] || '' };
}

async function downloadMediaFromUrl(url) {
    return isGDriveLink(url) ? downloadGoogleDrive(url) : downloadDirectUrl(url);
}

async function downloadAudioFromLink(link) {
    if (isTikTokLink(link)) {
        const res = await axios.get(`https://tikwm.com/api/?url=${encodeURIComponent(link)}`, { timeout: 20000 });
        const musicUrl = res.data?.data?.music;
        if (!musicUrl) throw new Error('Gagal ambil audio dari TikTok (link salah / API tikwm lagi down?).');
        return downloadDirectUrl(musicUrl);
    }
    if (isGDriveLink(link)) return downloadGoogleDrive(link);
    return downloadDirectUrl(link);
}

function quotedMediaType(m) {
    const msg = m.quoted?.message || m.quoted;
    if (!msg) return null;
    if (msg.imageMessage) return 'image';
    if (msg.videoMessage) return 'video';
    if (msg.audioMessage) return 'audio';
    return null;
}

async function downloadQuotedMedia(m) {
    if (!m.quoted) return null;
    if (typeof m.quoted.download === 'function') return m.quoted.download();

    const { downloadMediaMessage } = require('@itsliaaa/baileys');
    return downloadMediaMessage({ key: m.quoted.key, message: m.quoted.message || m.quoted }, 'buffer', {});
}

function guessAudioExt(url, contentType) {
    if (contentType) {
        if (contentType.includes('mpeg')) return 'mp3';
        if (contentType.includes('mp4') || contentType.includes('m4a')) return 'm4a';
        if (contentType.includes('wav')) return 'wav';
        if (contentType.includes('ogg') || contentType.includes('opus')) return 'ogg';
    }
    if (url) {
        const match = url.match(/\.(\w{2,4})(?:\?|$)/);
        if (match) return match[1].toLowerCase();
    }
    return 'mp3';
}

// ============================================================
// Mux audio ke video pakai ffmpeg (setelah render selesai)
// ============================================================
async function mergeAudioWithFfmpeg(videoBuffer, audioBuffer, audioExt) {
    const stamp = Date.now();
    const videoPath = path.join(TMP_DIR, `am-video-${stamp}.mp4`);
    const audioPath = path.join(TMP_DIR, `am-audio-${stamp}.${audioExt || 'mp3'}`);
    const outputPath = path.join(TMP_DIR, `am-final-${stamp}.mp4`);

    fs.writeFileSync(videoPath, videoBuffer);
    fs.writeFileSync(audioPath, audioBuffer);

    try {
        await new Promise((resolve, reject) => {
            execFile(
                ffmpegPath,
                ['-y', '-i', videoPath, '-i', audioPath, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-shortest', outputPath],
                (err, _stdout, stderr) => {
                    if (err) return reject(new Error(`ffmpeg gagal: ${stderr || err.message}`));
                    resolve();
                }
            );
        });
        return fs.readFileSync(outputPath);
    } finally {
        for (const p of [videoPath, audioPath, outputPath]) {
            if (p && fs.existsSync(p)) {
                try { fs.unlinkSync(p); } catch (_) {}
            }
        }
    }
}

// ============================================================
// Halaman AM
// ============================================================
async function openAmPage() {
    const browser = await getBrowser();
    const page = await browser.newPage();
    page.on('pageerror', (err) => console.log('[amrender][page error]', err.message || err));
    page.on('requestfailed', (req) => console.log('[amrender][request failed]', req.url(), '-', req.failure()?.errorText));
    page.on('console', (msg) => {
        const t = msg.text();
        if (t.startsWith('[amdbg]')) console.log(t);
    });

    // Dipasang sebelum script player jalan:
    // - simpan semua Blob yang dibuat lewat createObjectURL
    // - jangan pernah revoke blob URL
    // - fetch("blob:...") dijawab langsung dari Blob yang disimpan (gak lewat jaringan Chromium)
    await page.evaluateOnNewDocument(() => {
        const blobs = new Map();
        const origCreate = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (obj) => {
            const url = origCreate(obj);
            if (obj instanceof Blob) {
                blobs.set(url, obj);
                console.log('[amdbg] createObjectURL', url.slice(-12), obj.type, obj.size);
            }
            return url;
        };

        URL.revokeObjectURL = (url) => {
            console.log('[amdbg] revoke diabaikan', String(url).slice(-12));
        };

        const origFetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
            const url = typeof input === 'string' ? input : input?.url;
            if (url && url.startsWith('blob:')) {
                const b = blobs.get(url);
                if (b) {
                    console.log('[amdbg] fetch blob dari cache', url.slice(-12), b.size);
                    return new Response(b, { status: 200, headers: { 'Content-Type': b.type } });
                }
                console.log('[amdbg] fetch blob TIDAK ada di cache', url);
            }
            try {
                return await origFetch(input, init);
            } catch (e) {
                console.log('[amdbg] fetch gagal', url, e.message);
                throw e;
            }
        };
    });

    await page.goto(AM_PLAYER_URL, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.evaluate(() => window.AM.stopDefaultLoad?.());
    return page;
}

function isSessionDeadError(err) {
    const s = String(err?.message || err || '');
    return /detached Frame|Target closed|Session closed|Connection closed|Protocol error/i.test(s);
}

async function killSession(key) {
    const session = state.sessions[key];
    if (!session) return;
    delete state.sessions[key];
    try { await session.page.close(); } catch (_) {}
}

// ============================================================
// Render + mux audio (kalau ada) + kirim, dengan retry upload
// ============================================================
async function renderAndSend({ page, sock, m, audioSource, renderOptions }) {
    let lastPct = -1;
    await page.exposeFunction('__amOnProgress', (p) => {
        const pct = Math.floor(p.progressPct || 0);
        if (pct % 10 === 0 && pct !== lastPct) {
            lastPct = pct;
            console.log(`[amrender] progress ${pct}% (frame ${p.currentFrame}/${p.totalFrames})`);
        }
    }).catch(() => {});

    const render = await page.evaluate(async ({ resolution, fps, quality }) => {
        return await window.AM.renderVideo({
            resolution,
            fps,
            quality,
            onProgress: (p) => window.__amOnProgress && window.__amOnProgress(p),
        });
    }, renderOptions);

    if (!render?.base64) throw new Error('AM.renderVideo gak balikin base64 video.');

    let buffer = Buffer.from(render.base64.split(',')[1], 'base64');

    if (audioSource) {
        try {
            let audioBuffer, audioExt;
            if (audioSource.type === 'link') {
                const { buffer: buf, contentType } = await downloadAudioFromLink(audioSource.value);
                audioBuffer = buf;
                audioExt = guessAudioExt(audioSource.value, contentType);
            } else {
                audioBuffer = audioSource.value;
                audioExt = audioSource.ext || 'ogg';
            }
            buffer = await mergeAudioWithFfmpeg(buffer, audioBuffer, audioExt);
        } catch (err) {
            console.error('[amrender] gagal gabung audio:', err);
            throw new Error(`Videonya udah jadi, tapi いつき～なかの✨ gagal masangin audio-nya :(\n${err.message}`);
        }
    }

    const caption = box('sᴇʟᴇsᴀɪ', [
        'Yeay, video preset AM-nya selesai di-render~ 🎬',
        `Durasi: ${render.durationSec ?? '-'}s | Ukuran: ${render.sizeBytes ? (render.sizeBytes / 1024 / 1024).toFixed(2) + ' MB' : '-'}`,
        `Nih hasilnya buat Kak ${m.pushName || ''}~ ⭐`,
    ]);

    let lastErr;
    for (let attempt = 1; attempt <= MAX_UPLOAD_RETRIES; attempt++) {
        try {
            const liveSock = getLiveSock(sock);
            await liveSock.sendMessage(m.chat, { video: buffer, mimetype: 'video/mp4', caption }, { quoted: m });
            return;
        } catch (err) {
            lastErr = err;
            console.error(`[amrender] upload attempt ${attempt}/${MAX_UPLOAD_RETRIES} gagal:`, err.message || err);
            if (attempt < MAX_UPLOAD_RETRIES) await new Promise((r) => setTimeout(r, attempt * 3000));
        }
    }
    throw new Error(`Upload video-nya gagal setelah ${MAX_UPLOAD_RETRIES}x coba: ${lastErr?.message || lastErr}`);
}

async function processQueue(sock) {
    if (state.busy) return;
    const job = state.queue.shift();
    if (!job) return;

    state.busy = true;
    try {
        if (typeof job.deferred === 'function') {
            await job.deferred();
        } else {
            await runQuickRender(job, sock);
        }
    } catch (err) {
        console.error('[amrender] queue error:', err);
        await reply(sock, job.m, box('ɢᴀɢᴀʟ', [err.message]));
    } finally {
        state.busy = false;
        if (state.queue.length > 0) processQueue(sock);
    }
}

async function runQuickRender(job, sock) {
    const { m, presetLink, audioSource, renderOptions } = job;
    await reply(sock, m, box('ᴍᴇᴍᴜʟᴀɪ', ['Nyiapin render-nya dulu ya, Kak~ 🕕']));

    let page;
    try {
        page = await openAmPage();
        await page.evaluate(async (link) => { await window.AM.loadPreset(link); }, presetLink);
        await renderAndSend({ page, sock, m, audioSource, renderOptions });
    } finally {
        if (page) await page.close().catch(() => {});
    }
}

function helpText() {
    return box('ᴀᴍ ʀᴇɴᴅᴇʀ', [
        'いつき～なかの✨ bantuin render preset Alight Motion jadi MP4 yaa~ 🎀',
        '',
        '.amrender load <link> — mulai sesi',
        '.amrender media <index> — reply gambar/video buat isi slot',
        '.amrender media <index> <url> — isi slot pakai URL/Drive (gak perlu reply)',
        '.amrender audio <link> — pasang audio dari link (TikTok/Drive/direct)',
        '.amrender audio — reply audio/voice note buat dipasang',
        '.amrender quality <res> <fps> [quality] — ubah resolusi/fps sebelum render',
        '.amrender go — render & kirim',
        '.amrender cancel — batalin sesi',
        '.amrender queue — cek status antrian',
        '',
        'Quick render: .amrender <link>[|link_audio][|res][|fps][|quality]',
    ]);
}

const pluginConfig = {
    name: 'amrender',
    alias: ['amvideo', 'renderam'],
    category: 'tools',
    description: 'Render video dari link preset Alight Motion (AM), sesi interaktif per-slot (index) buat ganti media & audio via URL atau reply',
    usage: '.amrender load <link-preset-AM>',
    example: '.amrender load https://alight.link/xxxx lalu .amrender media 0 (reply gambar) lalu .amrender go',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
};

async function handler(m, { sock }) {
    const args = (m.text || '').trim().split(/\s+/).filter(Boolean);
    const key = sessKey(m);
    const sub = (args[0] || '').toLowerCase();

    if (!args.length) return reply(sock, m, helpText());

    if (sub === 'queue') {
        const total = state.queue.length + (state.busy ? 1 : 0);
        return reply(sock, m, box('ᴀɴᴛʀɪᴀɴ', [`Diproses: ${state.busy ? 1 : 0} | Nunggu: ${state.queue.length}`, `Total: ${total}`]));
    }

    if (sub === 'load') {
        if (state.sessions[key]) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Masih ada sesi aktif kamu, Kak~ Pakai .amrender go buat render, atau .amrender cancel dulu.']));

        const link = args[1];
        const check = validatePresetLink(link);
        if (!check.valid) return reply(sock, m, box('ɢᴀɢᴀʟ', [check.reason]));

        await react(sock, m, '🕕');
        let page;
        try {
            page = await openAmPage();
            await page.evaluate(async (l) => { await window.AM.loadPreset(l); }, link);

            const [projects, slots] = await Promise.all([
                page.evaluate(() => window.AM.getAvailableProjects?.() || []),
                page.evaluate(() => window.AM.getMediaSlots()),
            ]);

            state.sessions[key] = {
                page,
                slots,
                audioSource: null,
                renderOptions: {
                    resolution: DEFAULT_RENDER_RESOLUTION,
                    fps: DEFAULT_RENDER_FPS,
                    quality: DEFAULT_RENDER_QUALITY,
                },
            };

            const lines = ['Preset-nya udah ke-load, Kak~ ✨'];
            if (projects && projects.length > 1) {
                const active = (projects.find((p) => p.selected) || projects[0]).title;
                lines.push(`Multi-project (${projects.length}), いつき～なかの✨ pakein "${active}"`);
            }
            if (slots && slots.length > 0) {
                lines.push(`Slot media: ${slots.length}`);
                slots.forEach((s, i) => lines.push(`  [${i}] ${s.name}`));
                lines.push('Isi slot: .amrender media <index> (reply) atau .amrender media <index> <url>');
            } else {
                lines.push('Preset ini gak punya slot media.');
            }
            lines.push('Lanjut .amrender audio / .amrender quality (opsional) atau langsung .amrender go yaa~');

            await react(sock, m, '✅');
            return reply(sock, m, box('sᴇsɪ ᴅɪᴍᴜʟᴀɪ', lines));
        } catch (err) {
            console.error('[amrender] load error:', err);
            await react(sock, m, '❌');
            if (page) await page.close().catch(() => {});
            return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gagal load preset-nya :(', err.message]));
        }
    }

    if (sub === 'media') {
        const session = state.sessions[key];
        if (!session) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gak ada sesi aktif, Kak. Mulai dulu pakai .amrender load <link>']));

        const index = parseInt(args[1], 10);
        if (isNaN(index) || !session.slots[index]) {
            return reply(sock, m, box('ɢᴀɢᴀʟ', [`Index slot-nya gak valid. Ada ${session.slots.length} slot (0-${session.slots.length - 1}).`]));
        }
        const slot = session.slots[index];
        const url = args[2];

        await react(sock, m, '🕕');
        try {
            let dataUrl;
            if (url && /^https?:\/\//i.test(url)) {
                const { buffer, contentType } = await downloadMediaFromUrl(url);
                dataUrl = `data:${contentType || 'image/jpeg'};base64,${buffer.toString('base64')}`;
            } else {
                const type = quotedMediaType(m);
                if (!type || type === 'audio') {
                    await react(sock, m, '❌');
                    return reply(sock, m, box('ɢᴀɢᴀʟ', ['Reply gambar/video yang mau dipasang, atau kasih URL: .amrender media <index> <url>']));
                }
                const buffer = await downloadQuotedMedia(m);
                if (!buffer) {
                    await react(sock, m, '❌');
                    return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gagal ambil media dari pesan yang di-reply.']));
                }
                dataUrl = `data:${type === 'video' ? 'video/mp4' : 'image/jpeg'};base64,${buffer.toString('base64')}`;
            }

            await session.page.evaluate(async ({ slotId, media }) => { await window.AM.applyMedia(slotId, media); }, { slotId: slot.id, media: dataUrl });
            await react(sock, m, '✅');
            return reply(sock, m, box('sᴜᴋsᴇs', [`Slot [${index}] (${slot.name}) berhasil diganti, Kak~ 🎀`]));
        } catch (err) {
            console.error('[amrender] media error:', err);
            await react(sock, m, '❌');
            if (isSessionDeadError(err)) {
                await killSession(key);
                return reply(sock, m, box('ɢᴀɢᴀʟ', ['Sesi kamu keburu bermasalah (halaman render mati). Mulai lagi pakai .amrender load <link>~']));
            }
            return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gagal ganti media-nya :(', err.message]));
        }
    }

    if (sub === 'audio') {
        const session = state.sessions[key];
        if (!session) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gak ada sesi aktif, Kak. Mulai dulu pakai .amrender load <link>']));

        const link = args[1];
        if (link) {
            const check = validateAudioLink(link);
            if (!check.valid) return reply(sock, m, box('ɢᴀɢᴀʟ', [check.reason]));
            session.audioSource = { type: 'link', value: link };
            await react(sock, m, '✅');
            return reply(sock, m, box('sᴜᴋsᴇs', ['Audio dari link udah disiapin, bakal digabung pas render yaa~ 🎵']));
        }

        const type = quotedMediaType(m);
        if (type !== 'audio') return reply(sock, m, box('ɢᴀɢᴀʟ', ['Reply audio/voice note yang mau dipasang, atau kasih link: .amrender audio <link>']));

        await react(sock, m, '🕕');
        try {
            const buffer = await downloadQuotedMedia(m);
            if (!buffer) throw new Error('Gagal ambil audio dari pesan yang di-reply.');
            session.audioSource = { type: 'buffer', value: buffer, ext: 'ogg' };
            await react(sock, m, '✅');
            return reply(sock, m, box('sᴜᴋsᴇs', ['Audio dari reply udah disiapin, bakal digabung pas render yaa~ 🎵']));
        } catch (err) {
            await react(sock, m, '❌');
            return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gagal ambil audio-nya :(', err.message]));
        }
    }

    if (sub === 'quality') {
        const session = state.sessions[key];
        if (!session) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gak ada sesi aktif, Kak. Mulai dulu pakai .amrender load <link>']));

        const resolution = parseInt(args[1], 10);
        const fps = parseInt(args[2], 10);
        const quality = args[3];
        if (!resolution || !fps) {
            return reply(sock, m, box('ɢᴀɢᴀʟ', ['Format: .amrender quality <resolusi> <fps> [quality]', 'Contoh: .amrender quality 1080 60 high']));
        }
        session.renderOptions = { resolution, fps, quality: quality || session.renderOptions.quality };
        return reply(sock, m, box('ᴋᴜᴀʟɪᴛᴀs', [`Render option diset: ${resolution}p @ ${fps}fps (${session.renderOptions.quality}) yaa, Kak~`]));
    }

    if (sub === 'cancel') {
        const session = state.sessions[key];
        if (!session) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gak ada sesi aktif, Kak.']));
        await killSession(key);
        return reply(sock, m, box('ᴅɪʙᴀᴛᴀʟɪɴ', ['Sesi-nya udah いつき～なかの✨ batalin ya~']));
    }

    if (sub === 'go') {
        const session = state.sessions[key];
        if (!session) return reply(sock, m, box('ɢᴀɢᴀʟ', ['Gak ada sesi aktif, Kak. Mulai dulu pakai .amrender load <link>']));
        delete state.sessions[key];

        const doRender = async () => {
            try {
                await reply(sock, m, box('ᴍᴇʀᴇɴᴅᴇʀ', ['Mulai render-nya yaa, Kak~ 🕕']));
                await renderAndSend({ page: session.page, sock, m, audioSource: session.audioSource, renderOptions: session.renderOptions });
            } catch (err) {
                console.error('[amrender] go error:', err);
                if (isSessionDeadError(err)) {
                    await reply(sock, m, box('ɢᴀɢᴀʟ', ['Sesi kamu keburu bermasalah pas mau render. Mulai lagi pakai .amrender load <link>~']));
                } else {
                    await reply(sock, m, box('ɢᴀɢᴀʟ', ['Gagal render-nya :(', err.message]));
                }
            } finally {
                await session.page.close().catch(() => {});
            }
        };

        if (state.busy) {
            state.queue.push({ m, deferred: doRender });
            await reply(sock, m, box('ᴀɴᴛʀɪᴀɴ', [`Masuk antrian posisi #${state.queue.length} yaa, Kak~`]));
            return;
        }
        state.busy = true;
        try {
            await doRender();
        } finally {
            state.busy = false;
            processQueue(sock);
        }
        return;
    }

    // Quick render: .amrender <link>[|audio][|res][|fps][|quality]
    if (/^https?:\/\//i.test(args[0])) {
        const raw = args.join(' ');
        const [presetLink, audioLink, resStr, fpsStr, qualityStr] = raw.split('|').map((s) => s && s.trim());

        const presetCheck = validatePresetLink(presetLink);
        if (!presetCheck.valid) return reply(sock, m, box('ɢᴀɢᴀʟ', [presetCheck.reason]));

        let audioSource = null;
        if (audioLink) {
            const audioCheck = validateAudioLink(audioLink);
            if (!audioCheck.valid) return reply(sock, m, box('ɢᴀɢᴀʟ', [audioCheck.reason]));
            audioSource = { type: 'link', value: audioLink };
        } else if (quotedMediaType(m) === 'audio') {
            const buffer = await downloadQuotedMedia(m);
            if (buffer) audioSource = { type: 'buffer', value: buffer, ext: 'ogg' };
        }

        const renderOptions = {
            resolution: parseInt(resStr, 10) || DEFAULT_RENDER_RESOLUTION,
            fps: parseInt(fpsStr, 10) || DEFAULT_RENDER_FPS,
            quality: qualityStr || DEFAULT_RENDER_QUALITY,
        };

        const job = { m, presetLink, audioSource, renderOptions };
        state.queue.push(job);
        const pos = state.queue.length;
        if (state.busy || pos > 1) await reply(sock, m, box('ᴀɴᴛʀɪᴀɴ', [`Masuk antrian posisi #${pos} yaa, Kak~`]));
        processQueue(sock);
        return;
    }

    return reply(sock, m, helpText());
}

module.exports = {
    config: pluginConfig,
    handler,
};