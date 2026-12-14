const { vamxTiktok } = require('../../src/lib/vamx')
/**
✧ Name    : tiktokdl3
✧ Category: download
**/

'use strict'

const axios = require('axios')
const FormData = require('form-data')
const fetch = require('node-fetch')
const mime = require('mime-types')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFile } = require('child_process')
const ffmpegPath = require('ffmpeg-static')
const { proto, generateWAMessageFromContent, generateMessageIDV2 } = require('baileys')

/* =========================================================
 * pluginConfig = metadata plugin, dipakai handler.js buat registrasi command
 * ========================================================= */

const pluginConfig = {
    name: ['tiktokdl3'],
    alias: ['tt3', 'tiktok3', 'ttdown3'],
    category: 'download',
    description: 'Download video TikTok tanpa watermark (tampilan kartu HTML)',
    usage: '.tt3 <url>',
    example: '.tt3 https://vt.tiktok.com/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

const WEB_URL =
    'https://radiant-cucurucho-428266.netlify.app'
const BOT_JID =
    '0@bot'

// batas ukuran video di kartu HTML (harus di bawah 1 MB, sisakan margin)
const TARGET_BYTES = 900 * 1024

/* =========================================================
 * API + DOWNLOAD (sama seperti tiktokdl2)
 * ========================================================= */

async function callApi(url) {
    const data = await vamxTiktok(url)
    if (!data?.status) throw new Error('API tidak mengembalikan data yang valid.')
    return data.result
}

// link pendek (tiktok.com/t/xxx, vt.tiktok.com/xxx) diikuti redirect-nya sampai URL lengkap
async function resolveShortUrl(url) {
    try {
        const res = await axios.get(url, {
            maxRedirects: 5,
            timeout: 15000,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
            validateStatus: () => true
        })
        const finalUrl = res?.request?.res?.responseUrl
        if (finalUrl && finalUrl.includes('tiktok.com')) return finalUrl.split('?')[0]
    } catch (e) {
        console.log('[TikTokDL3] resolve link pendek gagal:', e.message)
    }
    return url
}

async function fetchTikTok(url) {
    let result = await callApi(url)

    // kalau API tidak mengembalikan link video, coba lagi pakai URL lengkap hasil redirect
    if (result?.type !== 'image' && !collectVideoUrls(result).length) {
        const resolved = await resolveShortUrl(url)
        if (resolved !== url) {
            console.log('[TikTokDL3] coba ulang dengan URL lengkap:', resolved)
            result = await callApi(resolved)
        }
    }
    return result
}

async function downloadBuffer(url) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 60000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Referer': 'https://www.tiktok.com/'
        }
    })
    return Buffer.from(res.data)
}

// cek buffer beneran mp4 utuh (ada ftyp box), bukan file corrupt
function isValidMp4Buffer(buf) {
    if (!buf || buf.length < 10000) return false
    return buf.slice(4, 8).toString('ascii') === 'ftyp'
}

// kumpulkan semua kandidat link video: field yang sudah dikenal dulu, lalu scan seluruh response
function collectVideoUrls(result) {
    const alt = result?.alternatives
    const known = [
        typeof result?.data === 'string' ? result.data : null,
        Array.isArray(result?.data) ? result.data[0] : null,
        typeof alt === 'string' ? alt : null,
        alt?.hd,
        alt?.selected,
        alt?.sd,
        Array.isArray(alt) ? alt[0] : null,
        alt?.wm
    ].filter(u => typeof u === 'string' && u.startsWith('http'))

    const found = []
    const walk = (node, depth) => {
        if (node == null || depth > 5) return
        if (typeof node === 'string') {
            if (/^https?:\/\//.test(node)) found.push(node)
            return
        }
        if (Array.isArray(node)) {
            node.forEach(n => walk(n, depth + 1))
            return
        }
        if (typeof node === 'object') {
            for (const [key, value] of Object.entries(node)) {
                if (/avatar|cover|thumb|music|image|photo|author/i.test(key)) continue
                walk(value, depth + 1)
            }
        }
    }
    walk(result, 0)

    const scanned = found.filter(u =>
        !/\.(jpe?g|png|webp|gif|mp3|m4a)(\?|$)/i.test(u) &&
        !/^https?:\/\/(www\.)?tiktok\.com\//.test(u)
    )
    return [...new Set([...known, ...scanned])]
}

async function downloadValidVideoBuffer(result) {
    const candidates = collectVideoUrls(result)

    if (!candidates.length) {
        console.log('[TikTokDL3] raw result:', JSON.stringify(result)?.slice(0, 2000))
        throw new Error(
            'URL video tidak ditemukan di response API. Field: ' +
            Object.keys(result || {}).join(', ')
        )
    }

    let lastErr = null
    for (const url of candidates) {
        try {
            const buf = await downloadBuffer(url)
            if (isValidMp4Buffer(buf)) return buf
            console.log('[TikTokDL3] kandidat corrupt (bukan mp4 valid), coba berikutnya...')
        } catch (e) {
            lastErr = e
            console.log(`[TikTokDL3] kandidat gagal didownload: ${e.message}`)
        }
    }
    throw new Error(lastErr?.message || 'Semua kandidat video corrupt/gagal didownload.')
}

/* =========================================================
 * KOMPRES VIDEO (ffmpeg) - supaya < 1 MB dan bisa diputar di kartu
 * ========================================================= */

function runFfmpeg(args) {
    return new Promise((resolve, reject) => {
        if (!ffmpegPath) return reject(new Error('Binary ffmpeg tidak ditemukan.'))
        execFile(ffmpegPath, args, { timeout: 120000, maxBuffer: 10 * 1024 * 1024 }, (err, _out, stderr) => {
            if (err) return reject(new Error(String(stderr || err.message).slice(-300)))
            resolve()
        })
    })
}

function getDuration(file) {
    return new Promise((resolve) => {
        if (!ffmpegPath) return resolve(15)
        // ffmpeg -i tanpa output selalu "error", tapi stderr tetap berisi Duration
        execFile(ffmpegPath, ['-i', file], (_e, _o, stderr) => {
            const m = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(String(stderr || ''))
            resolve(m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 15)
        })
    })
}

async function encodeOnce(input, output, width, totalKbps, audioKbps) {
    const videoKbps = Math.max(40, totalKbps - audioKbps)
    await runFfmpeg([
        '-y', '-i', input,
        '-vf', `scale=${width}:-2`,
        '-c:v', 'libx264', '-preset', 'veryfast',
        '-b:v', `${videoKbps}k`,
        '-maxrate', `${videoKbps}k`,
        '-bufsize', `${videoKbps * 2}k`,
        '-c:a', 'aac', '-b:a', `${audioKbps}k`, '-ac', '1',
        '-movflags', '+faststart',
        output
    ])
    return fs.readFileSync(output)
}

async function compressVideo(buffer) {
    if (buffer.length <= TARGET_BYTES) return buffer

    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const input = path.join(os.tmpdir(), `tt_in_${id}.mp4`)
    const output = path.join(os.tmpdir(), `tt_out_${id}.mp4`)
    fs.writeFileSync(input, buffer)

    try {
        const dur = Math.max(1, await getDuration(input))
        const audioKbps = 32
        let totalKbps = Math.floor((TARGET_BYTES * 8) / dur / 1000)
        // video panjang -> resolusi lebih kecil biar nggak pecah banget
        let width = dur > 45 ? 240 : 360

        let out = await encodeOnce(input, output, width, totalKbps, audioKbps)

        // kalau masih kebesaran, ulangi sekali dengan bitrate dipotong 25%
        if (out.length > TARGET_BYTES) {
            console.log(`[TikTokDL3] masih ${(out.length / 1024).toFixed(0)} KB, coba lagi lebih kecil...`)
            totalKbps = Math.floor(totalKbps * 0.75)
            out = await encodeOnce(input, output, width, totalKbps, audioKbps)
        }

        if (out.length > TARGET_BYTES) throw new Error('Video masih terlalu besar setelah kompres.')
        console.log(`[TikTokDL3] kompres: ${(buffer.length / 1024).toFixed(0)} KB -> ${(out.length / 1024).toFixed(0)} KB`)
        return out
    } finally {
        fs.rmSync(input, { force: true })
        fs.rmSync(output, { force: true })
    }
}

/* =========================================================
 * UPLOAD
 * ========================================================= */

async function uploadToCatbox(buffer, filename) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('fileToUpload', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form, headers: form.getHeaders() })
    if (!res.ok) throw new Error('Catbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return url
}

async function uploadToLitterbox(buffer, filename) {
    const form = new FormData()
    form.append('reqtype', 'fileupload')
    form.append('time', '72h')
    form.append('fileToUpload', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', { method: 'POST', body: form, headers: form.getHeaders() })
    if (!res.ok) throw new Error('Litterbox gagal')
    const url = await res.text()
    if (!url.startsWith('http')) throw new Error('Invalid response')
    return url
}

async function uploadToKappa(buffer, filename) {
    const form = new FormData()
    form.append('file', buffer, { filename, contentType: mime.lookup(filename) || 'application/octet-stream' })
    const res = await fetch('https://kappa.lol/api/upload', {
        method: 'POST', body: form,
        headers: { ...form.getHeaders(), 'User-Agent': 'Mozilla/5.0' },
        timeout: 60000
    })
    if (!res.ok) throw new Error('Kappa gagal')
    const data = JSON.parse(await res.text())
    if (!data?.link) throw new Error('Invalid response')
    return data.link
}

async function uploadVideo(buffer, filename) {
    const uploaders = [
        { name: 'Catbox',    fn: () => uploadToCatbox(buffer, filename) },
        { name: 'Litterbox', fn: () => uploadToLitterbox(buffer, filename) },
        { name: 'Kappa',     fn: () => uploadToKappa(buffer, filename) },
    ]
    for (const u of uploaders) {
        try {
            const url = await u.fn()
            console.log(`[TikTokDL3] Upload berhasil via ${u.name}: ${url}`)
            return url
        } catch (e) {
            console.log(`[TikTokDL3] Upload gagal ${u.name}: ${e.message}`)
        }
    }
    throw new Error('Semua host upload gagal.')
}

/* =========================================================
 * ESCAPE (data dari API disisipkan ke <script>, harus aman)
 * ========================================================= */

function escapeForScript(text = '') {
    return JSON.stringify(String(text))
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
}
function escapeJsonForScript(json = '{}') {
    return String(json)
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
}

/* =========================================================
 * DATA KARTU (result API -> objek DATA di HTML)
 * ========================================================= */

function buildCardData(result, tiktokUrl) {
    const a = result.author || {}
    const s = result.stats || {}
    const mu = result.music_info || {}
    const meta = result.metadata || {}
    const durasi =
        (!result.duration || result.duration === '0 seconds')
            ? ''
            : String(result.duration)
    return {
        url: tiktokUrl,
        title: String(result.title || 'TikTok Video').slice(0, 200),
        region: String(result.region || ''),
        taken_at: String(result.taken_at || ''),
        duration: durasi,
        quality: String(meta.video_quality || 'HD'),
        author: {
            nickname: String(a.nickname || a.username || 'unknown').slice(0, 60),
            username: String(a.username || '')
        },
        stats: {
            views: s.views,
            likes: s.likes,
            comment: s.comment,
            share: s.share,
            save: s.save,
            download: s.download
        },
        music: {
            title: String(mu.title || '').slice(0, 100),
            author: String(mu.author || '').slice(0, 60),
            duration: String(mu.duration || ''),
            original: Boolean(mu.original)
        }
    }
}

/* =========================================================
 * CREATE HTML
 *
 * Semua backslash di template literal ini harus ditulis dobel.
 * (Saat ini HTML-nya tidak butuh backslash sama sekali.)
 * ========================================================= */

function createCardHTML(data, videoUrl) {
    const safeData = escapeJsonForScript(JSON.stringify(data))
    const safeVideo = escapeForScript(videoUrl)
    return `
<style>
* {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
}
html,
body {
    margin: 0;
    padding: 0;
    background: transparent;
    color: #fff;
}
button {
    font-family: inherit;
    color: inherit;
    cursor: pointer;
}
.wrap {
    --ink: #fff3fb;
    --mut: rgba(255,243,251,.58);
    --line: rgba(255,255,255,.11);
    --pink: #ff4d94;
    --cyan: #5ce1ff;
    --gold: #ffd166;
    --card: rgba(255,255,255,.06);
    width: 100%;
    max-width: 460px;
    margin: auto;
    padding: 8px;
    color: var(--ink);
    font-family: ui-rounded, 'Avenir Next', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
.card {
    position: relative;
    overflow: hidden;
    padding: 14px;
    border-radius: 24px;
    background: linear-gradient(160deg, rgba(60,30,90,.92), rgba(15,10,31,.96));
    border: 1px solid var(--line);
    box-shadow: 0 24px 60px rgba(0,0,0,.5);
}
.top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; font-size: 13px; font-weight: 700; }
.tag { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 99px; background: rgba(255,77,148,.16); border: 1px solid rgba(255,77,148,.4); }
.tag i { font-style: normal; color: var(--gold); }
.brand { color: var(--mut); font-weight: 600; }
.frame {
    padding: 2px;
    border-radius: 22px;
    background: linear-gradient(140deg, var(--pink), var(--cyan) 55%, var(--gold));
    box-shadow: 0 14px 40px rgba(255,77,148,.28);
    margin: 0 auto;
    max-width: 100%;
    transition: width .25s;
}
.stage { position: relative; height: 420px; width: 100%; border-radius: 20px; overflow: hidden; background: #000; cursor: pointer; transition: height .25s; }
.fake {
    position: absolute;
    inset: 0;
    background: linear-gradient(160deg, #2b1055, #7597de 60%, #ff7eb3);
    background-size: 200% 200%;
    animation: drift 8s ease-in-out infinite alternate;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 6px;
    text-align: center;
    padding: 20px;
}
.fake b { font-size: 54px; animation: bob 3s ease-in-out infinite; }
.fake span { font-size: 13px; font-weight: 700; opacity: .85; }
@keyframes drift { to { background-position: 100% 100%; } }
@keyframes bob { 50% { transform: translateY(-8px) rotate(6deg); } }
video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35), transparent 28%, transparent 55%, rgba(0,0,0,.78)); pointer-events: none; }
.badge { position: absolute; top: 10px; left: 10px; padding: 3px 9px; border-radius: 8px; background: rgba(0,0,0,.5); font-size: 12px; font-weight: 800; }
.mute { position: absolute; top: 8px; right: 8px; width: 34px; height: 34px; border: 0; border-radius: 50%; background: rgba(0,0,0,.5); font-size: 15px; }
.play {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 68px;
    height: 68px;
    margin: -34px 0 0 -34px;
    border-radius: 50%;
    border: 0;
    background: rgba(255,255,255,.95);
    color: #c2185b;
    font-size: 26px;
    padding-left: 5px;
    box-shadow: 0 0 0 8px rgba(255,255,255,.2), 0 10px 30px rgba(0,0,0,.4);
    transition: .2s;
}
.stage.playing .play { opacity: 0; transform: scale(.7); pointer-events: none; }
.who { position: absolute; left: 12px; right: 12px; bottom: 34px; display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 800; text-shadow: 0 1px 6px #000; }
.who small { display: block; font-size: 12px; font-weight: 600; opacity: .8; }
.ctl { position: absolute; left: 12px; right: 12px; bottom: 10px; display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; }
.track { flex: 1; height: 14px; display: flex; align-items: center; cursor: pointer; }
.track div { position: relative; width: 100%; height: 4px; border-radius: 4px; background: rgba(255,255,255,.3); }
.track i { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 4px; background: linear-gradient(90deg, var(--pink), var(--gold)); }
.track i::after { content: ""; position: absolute; right: -5px; top: -3px; width: 10px; height: 10px; border-radius: 50%; background: #fff; box-shadow: 0 0 8px var(--pink); }
.ava { flex: 0 0 auto; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 16px; background: linear-gradient(135deg, var(--pink), var(--gold)); color: #2b0a1c; box-shadow: 0 0 0 2px #fff; }
h1 { margin: 14px 2px 0; font-size: 19px; line-height: 1.25; font-weight: 800; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.author { display: flex; align-items: center; gap: 10px; margin: 10px 2px 0; }
.author .ava { width: 40px; height: 40px; box-shadow: none; }
.author b { display: block; font-size: 16px; }
.author span { font-size: 13px; color: var(--mut); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 0; }
.chip { padding: 5px 10px; border-radius: 99px; background: var(--card); border: 1px solid var(--line); font-size: 12.5px; font-weight: 600; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
.stat { padding: 10px 6px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); text-align: center; }
.stat em { font-style: normal; font-size: 18px; }
.stat b { display: block; margin-top: 2px; font-size: 17px; font-weight: 800; }
.stat span { font-size: 11.5px; color: var(--mut); }
.music { display: flex; align-items: center; gap: 12px; margin-top: 12px; padding: 11px; border-radius: 16px; background: linear-gradient(120deg, rgba(255,77,148,.14), rgba(92,225,255,.1)); border: 1px solid var(--line); }
.disc { flex: 0 0 auto; position: relative; width: 54px; height: 54px; border-radius: 50%; background: conic-gradient(#1b1030, #4b2a7a, #1b1030, #6b3a9a, #1b1030); box-shadow: 0 0 0 2px rgba(255,255,255,.18); }
.disc::after { content: ""; position: absolute; inset: 19px; border-radius: 50%; background: linear-gradient(135deg, var(--pink), var(--gold)); box-shadow: 0 0 0 3px #120a24; }
.wrap.on .disc { animation: spin 3.5s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.mi { min-width: 0; flex: 1; }
.mi b { display: block; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mi span { display: block; font-size: 12.5px; color: var(--mut); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.eq { display: flex; align-items: flex-end; gap: 2px; height: 20px; }
.eq u { width: 3px; height: 5px; border-radius: 2px; background: var(--cyan); }
.wrap.on .eq u { animation: eq .8s ease-in-out infinite alternate; }
.eq u:nth-child(2) { animation-delay: .2s; }
.eq u:nth-child(3) { animation-delay: .4s; }
.eq u:nth-child(4) { animation-delay: .1s; }
@keyframes eq { to { height: 20px; } }
.btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
.btn { padding: 13px; border-radius: 14px; border: 1px solid var(--line); background: var(--card); font-size: 15px; font-weight: 800; }
.btn:active { transform: scale(.96); }
.btn.main { background: linear-gradient(135deg, var(--pink), #ff7a59); border-color: transparent; color: #fff; box-shadow: 0 8px 22px rgba(255,77,148,.35); }
.btn.liked { border-color: var(--pink); color: var(--pink); }
.foot { margin-top: 16px; text-align: center; font-size: 12.5px; line-height: 1.6; color: var(--mut); }
.foot b { color: var(--ink); }
.toast { position: absolute; left: 50%; bottom: 14px; transform: translate(-50%, 20px); max-width: 90%; padding: 10px 16px; border-radius: 12px; background: #1d1236; border: 1px solid var(--line); font-size: 14px; font-weight: 700; opacity: 0; transition: .25s; pointer-events: none; z-index: 9; text-align: center; }
.toast.show { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
</style>
<div class="wrap" id="ttRoot">
<div class="card">
<div class="top"><span class="tag"><i>✦</i> TikTok · tanpa watermark</span><span class="brand">Itsuki</span></div>
<div class="frame" id="frame"><div class="stage" id="stage">
<div class="fake"><b>⭐</b><span>Memuat video...</span></div>
<video id="v" playsinline muted preload="metadata"></video>
<div class="shade"></div>
<div class="badge" id="qual">HD</div>
<button class="mute" id="mute" type="button">🔇</button>
<button class="play" id="play" type="button">▶</button>
<div class="who"><div class="ava" id="ava1">H</div><div><span id="nick1">-</span><small id="user1"></small></div></div>
<div class="ctl"><span id="tm">0:00 / 0:00</span><div class="track" id="track"><div><i id="bar"></i></div></div></div>
</div></div>
<h1 id="title">-</h1>
<div class="author"><div class="ava" id="ava2">H</div><div><b id="nick2">-</b><span id="user2"></span></div></div>
<div class="chips" id="chips"></div>
<div class="stats" id="stats"></div>
<div class="music">
<div class="disc"></div>
<div class="mi"><b id="mTitle">-</b><span id="mSub"></span></div>
<div class="eq"><u></u><u></u><u></u><u></u></div>
</div>
<div class="btns">
<button class="btn main" id="copy" type="button">🔗 Salin link</button>
<button class="btn" id="like" type="button">🤍 Suka</button>
</div>
<div class="foot">🌸 Downloaded with love by<br><b>✨ Itsuki Bot ✨</b><br>「 いつき～なかの✨ 」· いつき～なかの✨ selalu ada buat kamu~ 💖</div>
<div class="toast" id="toast"></div>
</div>
</div>
<script>
(function () {
'use strict';
var DATA = ${safeData};
var VIDEO_URL = ${safeVideo};
var $ = function (i) { return document.getElementById(i); };
var root = $('ttRoot');

function num(n) {
    if (n === undefined || n === null || n === '') return '-';
    var x = Number(n);
    if (isNaN(x)) return String(n);
    if (x >= 1e6) return (x / 1e6).toFixed(1).replace('.0', '') + 'M';
    if (x >= 1e3) return (x / 1e3).toFixed(1).replace('.0', '') + 'K';
    return String(x);
}
function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
}
var toastT;
function toast(t) {
    var e = $('toast');
    e.textContent = t;
    e.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { e.classList.remove('show'); }, 1800);
}

/* ---------- render data ---------- */
var A = DATA.author || {};
var nick = A.nickname || 'unknown';
var user = A.username ? '@' + A.username : '';
$('title').textContent = DATA.title || 'TikTok Video';
$('nick1').textContent = nick;
$('nick2').textContent = nick;
$('user1').textContent = user;
$('user2').textContent = user;
$('ava1').textContent = $('ava2').textContent = nick.charAt(0).toUpperCase();
$('qual').textContent = DATA.quality || 'HD';

[
    DATA.region ? '🌏 ' + DATA.region : '',
    DATA.taken_at ? '📅 ' + DATA.taken_at : '',
    DATA.duration ? '⏱️ ' + DATA.duration : '',
    DATA.quality ? '🎥 ' + DATA.quality : ''
].filter(Boolean).forEach(function (c) {
    var s = document.createElement('span');
    s.className = 'chip';
    s.textContent = c;
    $('chips').appendChild(s);
});

var S = DATA.stats || {};
var likesEl = null;
[['👁️', 'views', 'Views'], ['❤️', 'likes', 'Likes'], ['💬', 'comment', 'Komentar'], ['🔁', 'share', 'Share'], ['🔖', 'save', 'Simpan'], ['⬇️', 'download', 'Unduh']].forEach(function (r) {
    var d = document.createElement('div');
    d.className = 'stat';
    var e = document.createElement('em');
    e.textContent = r[0];
    var b = document.createElement('b');
    b.textContent = num(S[r[1]]);
    if (r[1] === 'likes') likesEl = b;
    var s = document.createElement('span');
    s.textContent = r[2];
    d.appendChild(e);
    d.appendChild(b);
    d.appendChild(s);
    $('stats').appendChild(d);
});

var M = DATA.music || {};
$('mTitle').textContent = M.title || 'Suara asli';
$('mSub').textContent = [M.author, M.duration, M.original ? 'Original' : ''].filter(Boolean).join(' · ');

/* ---------- player ---------- */
var v = $('v'), stage = $('stage'), frame = $('frame');
var playing = false, t = 0, dur = 0, ratio = 9 / 16;
v.src = VIDEO_URL + '#t=0.1';

function fit() {
    var r = Math.max(.3, Math.min(4, ratio));
    var W = frame.parentNode.clientWidth || 380;
    var H = Math.min(W / r, 560);
    frame.style.width = Math.round(H * r + 4) + 'px';
    stage.style.height = Math.round(H) + 'px';
}
function paint() {
    $('bar').style.width = (dur ? Math.min(100, t / dur * 100) : 0) + '%';
    $('tm').textContent = fmt(t) + ' / ' + fmt(dur);
    stage.classList.toggle('playing', playing);
    root.classList.toggle('on', playing);
}
function toggle() {
    if (playing) { v.pause(); return; }
    var p = v.play();
    if (p && p.catch) p.catch(function () { toast('Video tidak bisa diputar'); });
}
v.addEventListener('loadedmetadata', function () {
    if (v.duration) dur = v.duration;
    if (v.videoWidth && v.videoHeight) { ratio = v.videoWidth / v.videoHeight; fit(); }
    paint();
});
v.addEventListener('timeupdate', function () { t = v.currentTime; paint(); });
v.addEventListener('play', function () { playing = true; paint(); });
v.addEventListener('pause', function () { playing = false; paint(); });
v.addEventListener('ended', function () { playing = false; t = 0; paint(); });
v.addEventListener('error', function () { toast('Video gagal dimuat'); });
stage.addEventListener('click', function (e) {
    if (e.target.closest('#mute') || e.target.closest('#track')) return;
    toggle();
});
$('mute').onclick = function () {
    v.muted = !v.muted;
    this.textContent = v.muted ? '🔇' : '🔊';
};
$('track').onclick = function (e) {
    if (!dur) return;
    var r = this.getBoundingClientRect();
    v.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur;
};

/* ---------- actions ---------- */
$('copy').onclick = function () {
    try {
        navigator.clipboard.writeText(DATA.url).then(
            function () { toast('✓ Link disalin'); },
            function () { toast(DATA.url); }
        );
    } catch (e) { toast(DATA.url); }
};
var liked = false;
var likeNum = Number(S.likes);
var canCount = S.likes !== undefined && S.likes !== null && S.likes !== '' && !isNaN(likeNum);
$('like').onclick = function () {
    liked = !liked;
    this.textContent = liked ? '💖 Disukai' : '🤍 Suka';
    this.classList.toggle('liked', liked);
    if (canCount && likesEl) {
        likeNum += liked ? 1 : -1;
        likesEl.textContent = num(likeNum);
    }
    if (liked) toast('Makasih udah suka~ 💖');
};

window.addEventListener('resize', fit);
fit();
paint();
})();
</script>
`
}

/* =========================================================
 * SEND RICH RESPONSE
 * ========================================================= */

function getOrigin(url) {
    try {
        return new URL(url).origin
    } catch {
        return ''
    }
}

async function sendTikTokCard(sock, m, html, videoUrl) {
    const responseId = generateMessageIDV2()
    const sources = [
        {
            source_type: 'THIRD_PARTY',
            source_display_name: 'TikTok Downloader',
            source_subtitle: 'Itsuki',
            source_url: WEB_URL
        }
    ]

    // domain tempat video di-host harus ikut dipercaya supaya <video> bisa dimuat
    const trusted = [WEB_URL, getOrigin(videoUrl)].filter(Boolean)

    const unifiedData = Buffer
        .from(
            JSON.stringify({
                response_id: responseId,
                sections: [
                    {
                        view_model: {
                            primitive: {
                                __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                payload: html,
                                trusted_sources: trusted
                            },
                            __typename: 'GenAISingleLayoutViewModel'
                        }
                    }
                ]
            })
        )
        .toString('base64')

    const isi = {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: 'TikTok Downloader',
                botResponseId: responseId,
                richResponseSourcesMetadata: {
                    sources
                }
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [
                        {
                            messageType: proto.AIRichResponseSubMessageType.AI_RICH_RESPONSE_TEXT,
                            messageText: 'TikTok Downloader'
                        }
                    ],
                    unifiedResponse: {
                        data: unifiedData
                    },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: {
                            botJid: BOT_JID
                        },
                        forwardOrigin: 4
                    }
                }
            }
        }
    }

    const msg = generateWAMessageFromContent(
        m.chat,
        isi,
        { messageId: generateMessageIDV2() }
    )
    await sock.relayMessage(
        m.chat,
        msg.message,
        { messageId: msg.key.id }
    )
}

/* =========================================================
 * HANDLER
 * ========================================================= */

async function handler(m, { sock }) {
    const input = m.body?.trim()

    if (!input) {
        return m.reply(
            `『 🌸 *ᴛɪᴋᴛᴏᴋ ᴅᴏᴡɴʟᴏᴀᴅᴇʀ 3* 🌸 』\n` +
            `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
            `✨ *Cara pakai:*\n` +
            `\`${m.prefix}tt3 <url>\`\n\n` +
            `💫 *Contoh:*\n` +
            `\`${m.prefix}tt3 https://vt.tiktok.com/xxx\`\n\n` +
            `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
            `> 💖 いつき～なかの✨ siap bantu download buat kamu~ 🌸`
        )
    }

    const urlMatch = input.match(
        /https?:\/\/(vt\.tiktok\.com|vm\.tiktok\.com|www\.tiktok\.com|tiktok\.com)[^\s]*/
    )

    if (!urlMatch) {
        return m.reply(
            `『 💔 *URL Tidak Valid~* 』\n\n` +
            `> Gunakan link TikTok yang valid ya~ ✨\n` +
            `> Contoh: \`https://vt.tiktok.com/xxx\`\n\n` +
            `> いつき～なかの✨ sayang kamu~ tapi linknya harus bener dulu~ 🌸`
        )
    }

    const tiktokUrl = urlMatch[0].split('?')[0]
    m.react('⭐')

    try {
        const result = await fetchTikTok(tiktokUrl)

        // tt3 khusus video. Slide foto masih lewat tiktokdl2.
        if (result.type === 'image') {
            m.react('⚠️')
            return m.reply(
                `『 🖼️ *Slide Belum Didukung~* 』\n\n` +
                `> TT3 baru bisa video ya~ ✨\n` +
                `> Untuk slide foto pakai \`${m.prefix}tiktok2 <url>\` dulu~ 🌸`
            )
        }

        const videoBuf = await downloadValidVideoBuffer(result)

        // kompres dulu supaya < 1 MB (syarat video bisa diputar di kartu)
        let cardBuf = videoBuf
        try {
            cardBuf = await compressVideo(videoBuf)
        } catch (compressErr) {
            console.error('[TikTokDL3] Kompres gagal, pakai video asli:', compressErr.message)
        }

        const hostedUrl = await uploadVideo(cardBuf, 'tiktok.mp4')

        const data = buildCardData(result, tiktokUrl)
        const html = createCardHTML(data, hostedUrl)

        try {
            await sendTikTokCard(sock, m, html, hostedUrl)
        } catch (cardErr) {
            // kartu gagal terkirim -> kirim video biasa (kualitas asli) supaya user tetap dapat hasilnya
            console.error('[TikTokDL3] Kartu gagal, kirim video biasa:', cardErr)
            await sock.sendMessage(
                m.chat,
                {
                    video: videoBuf,
                    caption:
                        `『 🎀 *${data.title}* 』\n\n` +
                        `👤 Author: ${data.author.nickname}\n\n` +
                        `🌸 Downloaded with love by\n✨ Itsuki Bot ✨`
                },
                { quoted: m }
            )
        }

        m.react('✅')
    } catch (err) {
        console.error('[TikTokDL3] Error:', err)
        m.react('❌')
        m.reply(
            `『 💥 *E R R O R* 』\n\n` +
            `> ${err?.message || err?.toString() || 'Unknown error'}\n\n` +
            `> 💔 Maaf ya~ いつき～なかの✨ gagal kali ini...\n` +
            `> Coba lagi nanti ya~ 🌸`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}