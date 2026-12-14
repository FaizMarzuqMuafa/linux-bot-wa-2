/**
✧ Name    : profile
✧ Category: user
✧ Fungsi  : Kartu profil RPG animasi (7 tier: Warrior sampai Mythic) yang dikirim sebagai
            rich HTML WhatsApp lewat AIRich, sama seperti plugin play3.
            Kalau pengiriman HTML gagal, otomatis balik ke tampilan teks + foto.
**/

'use strict'

const axios = require('axios')
const sharp = require('sharp')
const fs = require('fs')
const os = require('os')
const path = require('path')
const hsAsset = require('../../src/lib/assets')
const config = require('../../config')
const { getDatabase } = require('../../src/lib/database')
const { AIRich } = require('nakano')

const pluginConfig = {
    name: 'profile',
    alias: ['me', 'profil', 'myprofile', 'my'],
    category: 'user',
    description: 'Melihat profil user dengan RPG stats (kartu animasi 7 tier)',
    usage: '.profile [@user]',
    example: '.profile',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

/* =========================================================
 * HELPER
 * ========================================================= */
const ROLES = ['Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic', 'Legend', 'Mythic']

function tierIndex(level) {
    if (level >= 100) return 6
    if (level >= 80) return 5
    if (level >= 60) return 4
    if (level >= 40) return 3
    if (level >= 20) return 2
    if (level >= 10) return 1
    return 0
}

const clean = (jid) => String(jid || '').replace(/@.+/, '')

function idNum(n) {
    return String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function rupiah(n) {
    n = Number(n) || 0
    if (n >= 1e12) return 'Rp ' + (n / 1e12).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' T'
    return 'Rp ' + idNum(n)
}

function trim1(x) {
    return x.toFixed(1).replace('.', ',').replace(/,0$/, '')
}

function compact(n) {
    n = Number(n) || 0
    if (n >= 1e9) return trim1(n / 1e9) + ' M'
    if (n >= 1e6) return trim1(n / 1e6) + ' jt'
    if (n >= 1e3) return trim1(n / 1e3) + ' rb'
    return String(n)
}

function formatNumber(num) {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B'
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return String(num)
}

function getLevelBar(current, target) {
    const totalBars = 10
    const filledBars = Math.min(Math.floor((current / target) * totalBars), totalBars)
    return '▰'.repeat(filledBars) + '▱'.repeat(totalBars - filledBars)
}

function formatDate(ts) {
    if (!ts) return '-'
    try {
        return new Date(ts).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
    } catch { return '-' }
}

function formatDateTime(ts) {
    if (!ts) return '-'
    try {
        return new Date(ts).toLocaleString('id-ID', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        })
    } catch { return '-' }
}

function getMemberSince(registeredAt) {
    if (!registeredAt) return '-'
    try {
        const days = Math.floor((Date.now() - new Date(registeredAt).getTime()) / 86400000)
        if (days < 1) return 'Hari ini'
        if (days < 30) return `${days} hari`
        const months = Math.floor(days / 30)
        if (months < 12) return `${months} bulan`
        const years = Math.floor(months / 12)
        const remMonths = months % 12
        return remMonths > 0 ? `${years} tahun ${remMonths} bulan` : `${years} tahun`
    } catch { return '-' }
}

function getGenderEmoji(gender) {
    if (!gender) return ''
    const g = String(gender).toLowerCase()
    if (g === 'male' || g === 'l' || g === 'laki-laki' || g === 'pria') return '♂️'
    if (g === 'female' || g === 'p' || g === 'perempuan' || g === 'wanita') return '♀️'
    return ''
}

/* =========================================================
 * FOTO PROFIL & ABOUT
 * ========================================================= */
async function getProfilePic(sock, target) {
    try {
        const url = await sock.profilePictureUrl(target, 'image')
        if (url) {
            const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 })
            return Buffer.from(data)
        }
    } catch {}
    try {
        if (hsAsset.has('images/pp-kosong')) return await hsAsset.buffer('images/pp-kosong')
    } catch {}
    return null
}

async function toDataUri(buf) {
    if (!buf) return ''
    try {
        const out = await sharp(buf).resize(256, 256, { fit: 'cover' }).jpeg({ quality: 72 }).toBuffer()
        return 'data:image/jpeg;base64,' + out.toString('base64')
    } catch { return '' }
}

async function getAbout(sock, target) {
    try {
        const res = await sock.fetchStatus(target)
        if (res?.status) return String(res.status)
    } catch {}
    return '-'
}

/* =========================================================
 * FONT TERTANAM (internet diblokir di dalam HTML WhatsApp)
 * Diambil sekali dari Google Fonts oleh bot, lalu di-cache di tmp.
 * Kalau gagal, kartu tetap jalan dengan font bawaan perangkat.
 * ========================================================= */
const FONT_CACHE = path.join(os.tmpdir(), 'nakano-profile-fonts-v1.css')
const FONT_CSS_URL = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&family=Zen+Maru+Gothic:wght@400;500;700&display=swap'
let fontsPromise = null

function loadFonts() {
    if (fontsPromise) return fontsPromise
    fontsPromise = (async () => {
        try {
            const cached = fs.readFileSync(FONT_CACHE, 'utf8')
            if (cached.length > 1000) return cached
        } catch {}

        const { data: css } = await axios.get(FONT_CSS_URL, {
            timeout: 20000,
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' }
        })

        const re = /\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g
        const byUrl = new Map()
        let mt
        while ((mt = re.exec(css))) {
            if (mt[1] !== 'latin') continue
            const body = mt[2]
            const fam = /font-family:\s*'?([^;']+)'?;/.exec(body)?.[1]
            const wt = /font-weight:\s*([^;]+);/.exec(body)?.[1]?.trim()
            const url = /url\(([^)]+)\)/.exec(body)?.[1]
            const ur = /unicode-range:\s*([^;]+);/.exec(body)?.[1]
            if (!fam || !url || !wt) continue
            const e = byUrl.get(url) || { fam, ur, ws: [] }
            e.ws.push(wt)
            byUrl.set(url, e)
        }

        let out = ''
        for (const [url, e] of byUrl) {
            const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
            const nums = e.ws.flatMap(w => w.split(/\s+/)).map(Number).filter(Boolean)
            const lo = Math.min(...nums), hi = Math.max(...nums)
            out += `@font-face{font-family:'${e.fam}';font-style:normal;font-weight:${lo === hi ? lo : lo + ' ' + hi};font-display:swap;` +
                `src:url(data:font/woff2;base64,${Buffer.from(data).toString('base64')}) format('woff2');` +
                `${e.ur ? 'unicode-range:' + e.ur + ';' : ''}}\n`
        }
        if (out) { try { fs.writeFileSync(FONT_CACHE, out) } catch {} }
        return out
    })().catch((e) => {
        console.warn('[profile] font gagal diambil, pakai font bawaan:', e.message)
        fontsPromise = null
        return ''
    })
    return fontsPromise
}

/* =========================================================
 * TEMPLATE HTML KARTU (7 tier, animasi, logo guild 4 bentuk)
 * ========================================================= */
const TEMPLATE = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Itsuki Profile</title>
<style>/*__FONTS__*/</style>
<style>
:root{
  box-sizing:border-box;
  padding-top:env(safe-area-inset-top,0px);
  padding-bottom:env(safe-area-inset-bottom,0px);
  --page:#ece8f7; --page-ink:#2a2347;
  --night:#120d29; --night-2:#1e1840; --night-3:#2a2256;
  --star:#ff5c9a; --lilac:#b9a7ff; --gold:#ffd36b; --mint:#6fe3c1; --cyan:#6fe3ff; --paper:#fff4fa; --mute:#a79dd6;
}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--page:#0b0818;--page-ink:#e9e4ff}}
:root[data-theme="dark"]{--page:#0b0818;--page-ink:#e9e4ff}
html{height:100%;scroll-padding-top:env(safe-area-inset-top,0px)}
body{margin:0;min-height:100%;background:var(--page);color:var(--page-ink);font-family:"Zen Maru Gothic",system-ui,sans-serif;padding:16px 0 32px}
#stage{width:100%;max-width:900px;margin:0 auto;overflow:hidden}
#card{width:900px;transform-origin:0 0;display:grid;grid-template-columns:292px 1fr;background:var(--night);color:var(--paper);border-radius:28px;overflow:hidden;position:relative}
.side,.main{position:relative;z-index:1}

/* ===== layout dasar ===== */
.side{padding:34px 26px 28px;background:linear-gradient(180deg,#1e1840d9,#120d29a6);border-right:1px solid #ffffff1a;display:flex;flex-direction:column;align-items:center;text-align:center;overflow:hidden}
.ava{position:relative;width:176px;height:176px;margin-top:50px}
.ava .pic{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb3d1,#7a5cff 70%);display:grid;place-items:center;font:800 76px "Bricolage Grotesque",sans-serif;color:#fff;border:5px solid var(--night);z-index:2}
.lvl{position:absolute;right:-8px;bottom:0;z-index:4;background:linear-gradient(135deg,#ffe49a,#ffb83d);color:#3b2a00;font:800 17px "Bricolage Grotesque",sans-serif;padding:6px 13px;border-radius:999px;border:4px solid var(--night)}
.plate{position:relative;align-self:stretch;margin:24px -26px 6px;padding:14px 26px;overflow:hidden;text-align:left}
.name{margin:0;font:800 31px/1.15 "Bricolage Grotesque",sans-serif;letter-spacing:-.02em;position:relative}
.tag{display:block;margin-top:2px;color:var(--lilac);font-size:15px;position:relative}
.about{margin:14px 0 0;padding:12px 14px;border-radius:16px;background:#ffffff12;font-size:14px;line-height:1.5;color:#e3dcff;width:100%;box-sizing:border-box}
.pills{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:18px}
.pill{font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;background:#ffffff14;color:#e3dcff}
.pill.owner{background:var(--gold);color:#3b2a00}
.pill.ok{background:#6fe3c126;color:var(--mint)}
.role{margin-top:auto;padding-top:26px;width:100%}
.role b{display:block;font:800 30px "Bricolage Grotesque",sans-serif}
.role span{font-size:13px;color:var(--mute)}
.main{padding:32px 34px 26px;display:flex;flex-direction:column;gap:22px}
.hero{display:flex;align-items:flex-end;gap:18px}
.hero .big{font:800 92px/0.85 "Bricolage Grotesque",sans-serif;letter-spacing:-.05em;min-width:150px}
.hero .meta{flex:1;padding-bottom:4px}
.hero .meta .l1{display:flex;justify-content:space-between;font-size:15px;margin-bottom:8px;color:#e3dcff}
.hero .meta .l1 b{font-weight:700}
.seg{display:flex;gap:4px;position:relative;overflow:hidden;border-radius:5px}
.seg i{flex:1;height:14px;border-radius:5px;background:#ffffff17}
.vitals{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.vital,.box{background:#1e1840b8;border-radius:18px;padding:14px 15px;backdrop-filter:blur(6px)}
.vital .t{display:flex;justify-content:space-between;font-size:14px;margin-bottom:10px;color:#e3dcff}
.vital .t b{font-weight:700;color:var(--paper)}
.vital .seg i{height:9px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.box{padding:16px 18px}
.box h3{margin:0 0 12px;font:700 17px "Bricolage Grotesque",sans-serif;color:var(--lilac)}
.row{display:flex;justify-content:space-between;gap:12px;padding:6px 0;font-size:14.5px;border-bottom:1px dashed #ffffff1c}
.row:last-child{border-bottom:0}
.row span{color:#c9c0f0}
.row b{font-weight:700;text-align:right}
.coin b{color:var(--gold)}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{font-size:13px;padding:4px 10px;border-radius:8px;background:var(--night-3);color:#e3dcff}
.chip.more{background:transparent;color:var(--mute)}
.sub{font-size:13px;color:var(--mute);margin:12px 0 6px}
.foot{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding-top:18px;border-top:1px solid #ffffff1f}
.foot div{font-size:13px;color:var(--mute)}
.foot b{display:block;margin-top:3px;font-size:15px;color:var(--paper);font-weight:700}

/* ===== TIER: MYTHIC (puncak animasi) ===== */
@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes spin{to{--a:360deg}}
@keyframes rot{to{transform:rotate(360deg)}}
@keyframes tw{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
@keyframes flow{to{background-position:300% 0}}
@keyframes pulse{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.06)}}
@keyframes drift{from{transform:translate(-5%,-3%) rotate(0)}to{transform:translate(5%,4%) rotate(28deg) scale(1.12)}}
@keyframes bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-5px) rotate(2deg)}}
@keyframes sheen{0%{background-position:100% 0}45%,100%{background-position:0 0}}
@keyframes foil{to{background-position:300% 300%}}
@keyframes segin{from{transform:scaleX(0);opacity:0}to{transform:none;opacity:1}}
@keyframes shine{0%{left:-40%}60%,100%{left:130%}}
@keyframes glow{0%,100%{text-shadow:0 0 18px #ff5c9a88,0 0 40px #ffd36b44}50%{text-shadow:0 0 28px #ffd36bcc,0 0 64px #ff5c9a88}}
@keyframes lines{0%{opacity:0;transform:scale(.6)}4%{opacity:.8}14%{opacity:0;transform:scale(1.5)}100%{opacity:0}}
@keyframes wave{0%{transform:scale(0);opacity:0}3%{opacity:1}17%{transform:scale(80);opacity:0}100%{opacity:0}}
@keyframes flash{0%{opacity:0}3%{opacity:.6}10%,100%{opacity:0}}
@keyframes sweep{0%,6%{transform:translate(0,-50%) rotate(-20deg);opacity:0}9%{opacity:.95}20%{transform:translate(-1180px,-50%) rotate(30deg);opacity:.9}24%,100%{transform:translate(-1180px,-50%) rotate(30deg);opacity:0}}
@keyframes plate{0%,10%{transform:translateX(90px);opacity:0}22%,86%{transform:none;opacity:.95}96%,100%{transform:translateX(40px);opacity:0}}

.t-mythic{box-shadow:inset 0 0 70px #ff5c9a26}
.t-mythic::after{content:"";position:absolute;inset:0;border-radius:28px;padding:3px;background:conic-gradient(from var(--a),#ffd36b,#ff5c9a,#6fe3ff,#b9a7ff,#ffd36b);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:spin 5s linear infinite;pointer-events:none;z-index:6}
.aurora{position:absolute;inset:-25%;z-index:0;filter:blur(34px);background:radial-gradient(40% 30% at 20% 30%,#ff5c9a66,transparent),radial-gradient(35% 30% at 80% 20%,#6fe3ff55,transparent),radial-gradient(40% 35% at 60% 90%,#ffd36b55,transparent),radial-gradient(30% 30% at 10% 90%,#7a5cff66,transparent);animation:drift 12s ease-in-out infinite alternate}
#sp{position:absolute;left:0;top:0;width:900px;z-index:3;pointer-events:none}

/* avatar */
.aura{position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(circle,#ff5c9a99,#ffd36b55 52%,transparent 72%);animation:pulse 3s ease-in-out infinite}
.ring{position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(#ffd36b,#ff5c9a,#6fe3ff,#b9a7ff,#ffd36b);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));mask:radial-gradient(farthest-side,transparent calc(100% - 5px),#000 calc(100% - 4px));animation:rot 8s linear infinite;z-index:1}
.orb{position:absolute;border-radius:50%;animation:rot var(--d) linear infinite;z-index:3}
.orb i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 55%,var(--c) 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}
.orb b{position:absolute;top:-4px;left:50%;margin-left:-5px;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px var(--c),0 0 22px 6px var(--c)}
.crown{position:absolute;top:-50px;left:50%;width:96px;height:62px;margin-left:-48px;z-index:5;overflow:visible;animation:bob 3.4s ease-in-out infinite;filter:drop-shadow(0 4px 10px #ffb83d88)}
.crown .g{transform-box:fill-box;transform-origin:center;animation:tw 1.8s ease-in-out infinite}
.crown .g:nth-of-type(2){animation-delay:.6s}.crown .g:nth-of-type(3){animation-delay:1.2s}

/* nama & role */
.t-mythic .plate{background:linear-gradient(90deg,#ffffff00,#ff5c9a55 25%,#7a5cff77 50%,#6fe3ff55 75%,#ffffff00);background-size:200% 100%;animation:flow 8s linear infinite}
.t-mythic .name,.t-mythic .role b{background:linear-gradient(90deg,#ffd36b,#ff5c9a,#6fe3ff,#b9a7ff,#ffd36b);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:flow 5s linear infinite}
.t-mythic .role b{filter:drop-shadow(0 0 10px #ff5c9a99)}
.plate-star{position:absolute;right:-14px;top:50%;margin-top:-46px;width:92px;height:92px;fill:#fff;opacity:0;animation:plate 8s ease-in-out infinite;filter:drop-shadow(0 0 10px #ff5c9a)}

/* level & bar */
.t-mythic .hero .big{background:linear-gradient(180deg,#fff,#ffd36b 70%,#ff8fbd);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px #ffd36b88);animation:glow 3s ease-in-out infinite}
.seg i.on{background:linear-gradient(180deg,var(--c1,#ffe49a),var(--c2,#ff5c9a));box-shadow:0 0 9px var(--c2,#ff5c9a);transform-origin:left;animation:segin .45s both;animation-delay:calc(var(--k)*80ms + 4300ms)}
.seg::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(90deg,transparent,#ffffffaa,transparent);animation:shine 3s ease-in-out infinite}
.vital .seg::after{animation-delay:.8s}

/* overlay efek */
.fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4;border-radius:28px}
.fx>*{position:absolute}
.foil{inset:0;mix-blend-mode:color-dodge;opacity:.16;background:linear-gradient(115deg,#ff5c9a,#ffd36b,#6fe3ff,#b9a7ff,#ff5c9a);background-size:300% 300%;animation:foil 9s linear infinite}
.sheen{inset:0;background:linear-gradient(105deg,transparent 38%,#ffffff44 48%,#ffffff14 52%,transparent 62%);background-size:300% 100%;animation:sheen 5s ease-in-out infinite}
.lines{inset:0;transform-origin:146px 150px;background:repeating-conic-gradient(from 0deg at 146px 150px,#fff 0 1deg,transparent 1deg 5deg);-webkit-mask:radial-gradient(circle at 146px 150px,transparent 80px,#000 380px);mask:radial-gradient(circle at 146px 150px,transparent 80px,#000 380px);mix-blend-mode:screen;opacity:0;animation:lines 7s ease-out infinite}
.wave{left:146px;top:150px;width:10px;height:10px;margin:-5px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 14px #ff5c9a;opacity:0;animation:wave 7s ease-out infinite}
.wave.w2{border-color:var(--gold);animation-delay:.18s}
.flash{inset:0;background:radial-gradient(circle at 146px 150px,#fff,#ff5c9a88 45%,transparent 75%);opacity:0;animation:flash 7s ease-out infinite}
@keyframes cmx{0%,7%{transform:translateX(0);opacity:0}9%{opacity:1}24%{transform:translateX(-1200px);opacity:1}27%,100%{transform:translateX(-1200px);opacity:0}}
@keyframes cmy{0%,7%{transform:translateY(-120px) rotate(0) scale(.3)}15%{transform:translateY(260px) rotate(300deg) scale(1.25)}24%,100%{transform:translateY(-60px) rotate(640deg) scale(.45)}}
.cm{left:100%;top:230px;width:0;height:0;opacity:0;animation:cmx 7s cubic-bezier(.45,.05,.3,1) infinite;animation-delay:calc(4.1s + var(--i)*.07s)}
.cm svg{position:absolute;left:-210px;top:-210px;width:420px;height:420px;fill:var(--f);opacity:var(--o);mix-blend-mode:screen;filter:drop-shadow(0 0 22px var(--f));animation:cmy 7s cubic-bezier(.45,.05,.3,1) infinite;animation-delay:calc(4.1s + var(--i)*.07s)}

/* ===== UPGRADE: intro sinematik, sayap, sinar, meteor, konstelasi, guncangan ===== */
@keyframes intro{0%,72%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}
@keyframes beam{0%{transform:scale(1,0);opacity:1}50%{transform:scale(1,1);opacity:1}100%{transform:scale(60,1);opacity:0}}
@keyframes ltr{to{opacity:1;transform:none;filter:blur(0)}}
@keyframes subin{to{opacity:1;letter-spacing:.6em}}
@keyframes iw{0%{transform:scale(0);opacity:1}100%{transform:scale(70);opacity:0}}
@keyframes shake{0%,3%{transform:none}4%{transform:translate(-5px,3px)}6%{transform:translate(5px,-3px)}8%{transform:translate(-3px,2px)}11%,100%{transform:none}}
@keyframes flapL{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(9deg)}}
@keyframes flapR{0%,100%{transform:rotate(3deg)}50%{transform:rotate(-9deg)}}
@property --r{syntax:'<length>';inherits:false;initial-value:0px}
@keyframes iris{to{--r:1500px}}
@keyframes irr{0%{--r:0px;opacity:1}85%{opacity:1}100%{--r:1500px;opacity:0}}
@keyframes hide{to{visibility:hidden}}
@keyframes fi{to{opacity:1}}
@keyframes fo{to{opacity:0}}
@keyframes climb{to{transform:translateY(-900px)}}
@keyframes mblur{0%,100%{filter:blur(0)}50%{filter:blur(7px)}}
@keyframes slam{0%{transform:scale(1.55)}100%{transform:scale(1)}}
@keyframes jit{0%,100%{translate:0 0}20%{translate:-9px 2px}40%{translate:8px -2px}60%{translate:-5px 0}80%{translate:4px 1px}}
@keyframes fl{0%{opacity:.95}100%{opacity:0}}
@keyframes spk{0%{transform:translate(0,0) scale(1.3);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
@keyframes drawst{0%{stroke-dashoffset:100;fill-opacity:0}70%{stroke-dashoffset:0;fill-opacity:0}100%{stroke-dashoffset:0;fill-opacity:.18}}
.intro{position:absolute;inset:0;z-index:8;border-radius:28px;background:radial-gradient(circle at 50% 50%,#2a0f45,#05030f 70%);display:grid;place-items:center;overflow:hidden;pointer-events:none;-webkit-mask:radial-gradient(circle at 146px 150px,transparent var(--r),#000 calc(var(--r) + 3px));mask:radial-gradient(circle at 146px 150px,transparent var(--r),#000 calc(var(--r) + 3px));animation:iris 1.4s cubic-bezier(.5,0,.2,1) 3.7s forwards,hide 0s linear 5.1s forwards}
#wp{position:absolute;left:0;top:0;width:900px}
.vig,.burst,.flashi{position:absolute;inset:0}
.vig{background:radial-gradient(circle,transparent 35%,#000 105%)}
.flashi{background:#fff;opacity:0;animation:fl .8s ease-out 2.75s forwards}
.lad{grid-area:1/1;width:100%;height:150px;overflow:hidden;opacity:0;animation:fi .3s ease .3s forwards,slam .55s cubic-bezier(.2,1.6,.4,1) 2.75s,jit .5s steps(1) 2.75s}
.lt{display:flex;flex-direction:column;animation:climb 2.2s cubic-bezier(.6,0,.25,1) .5s both,mblur 2.2s ease-in-out .5s}
.lt b{display:block;height:150px;text-align:center;font:800 96px/150px "Bricolage Grotesque",sans-serif;color:var(--c);text-shadow:0 0 24px var(--c)}
.lt b.m{background:linear-gradient(90deg,#ffd36b,#ff5c9a,#6fe3ff,#b9a7ff,#ffd36b);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 22px #ff5c9a);animation:flow 3s linear infinite}
.stl{grid-area:1/1;width:580px;height:580px;fill:#ffd36b;fill-opacity:0;stroke:#ffd36b;stroke-width:.22;stroke-linejoin:round;filter:drop-shadow(0 0 12px #ff5c9a)}
.stl path{stroke-dasharray:100;stroke-dashoffset:100;animation:drawst .9s ease-in-out 2.8s forwards}
.lv{position:absolute;bottom:90px;left:0;right:0;text-align:center;font:700 22px "Bricolage Grotesque",sans-serif;color:#ffd36b;letter-spacing:.35em;opacity:0;animation:fi .3s ease .4s forwards,fo .3s ease 2.9s forwards}
.sp{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--c);box-shadow:0 0 12px 2px var(--c);opacity:0;animation:spk .9s ease-out forwards}
.intro .iw.w2{animation-delay:2.95s;border-color:#ff5c9a}
.ir{position:absolute;left:146px;top:150px;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;border:4px solid #ffe49a;box-shadow:0 0 40px 10px #ff5c9a99,inset 0 0 40px 8px #ffd36b88;opacity:0;z-index:9;pointer-events:none;animation:irr 1.4s cubic-bezier(.5,0,.2,1) 3.7s forwards}
.intro .beam{position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:linear-gradient(180deg,transparent,#fff,#ffd36b,transparent);box-shadow:0 0 40px 12px #ffd36b88;transform:scale(1,0);animation:beam 1.4s ease-out .2s forwards}
.intro .iw{position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px;border-radius:50%;border:4px solid #ffd36b;opacity:0;animation:iw 1.2s ease-out 2.75s forwards}
.ttl{grid-area:1/1;display:flex;gap:20px;font:800 120px/1 "Bricolage Grotesque",sans-serif}
.ttl span{background:linear-gradient(180deg,#fff,#ffd36b 60%,#ff5c9a);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;transform:translateY(40px) scale(2.2);filter:blur(14px);animation:ltr .7s cubic-bezier(.2,.9,.2,1) forwards;animation-delay:calc(1s + var(--i)*.11s)}
.intro .sub{grid-area:1/1;margin-top:150px;color:#ffd36b;letter-spacing:.3em;font-size:17px;font-weight:700;opacity:0;animation:subin .9s ease 3.1s forwards,fo .3s ease 4.4s forwards}
.rays{position:absolute;left:50%;top:50%;width:560px;height:560px;margin:-280px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#ffd36b55 0 5deg,transparent 5deg 15deg);-webkit-mask:radial-gradient(circle,#000 12%,transparent 64%);mask:radial-gradient(circle,#000 12%,transparent 64%);animation:rot 40s linear infinite;z-index:0}
.wings{position:absolute;left:-58px;top:-30px;width:292px;height:220px;z-index:0;overflow:visible;filter:drop-shadow(0 0 12px #ff5c9a99)}
.wing.l{transform-origin:110px 118px;animation:flapL 3.6s ease-in-out infinite}
.wing.r{transform-origin:182px 118px;animation:flapR 3.6s ease-in-out infinite}
.t-mythic .side,.t-mythic .main{animation:shake 7s ease-out 4.3s infinite}
.lines,.flash,.sweep,.wave{animation-delay:4.3s}.wave.w2{animation-delay:4.48s}
.replay{display:block;margin:14px auto 0;padding:9px 18px;border:0;border-radius:999px;background:#ff5c9a;color:#fff;font:700 14px "Zen Maru Gothic",sans-serif;cursor:pointer}
@property --b{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes pr{0%,10%{--b:0deg;opacity:0}14%{opacity:1}34%{--b:360deg;opacity:0}100%{--b:360deg;opacity:0}}
@keyframes pg{0%,10%,28%,100%{box-shadow:0 0 0 0 #ff5c9a00}16%{box-shadow:0 0 26px 6px #ff5c9acc,inset 0 0 22px #ffd36b66}}
@keyframes af{0%,10%{transform:scaleY(0)}13%{transform:scaleY(var(--h))}16%{transform:scaleY(calc(var(--h)*.4))}19%{transform:scaleY(var(--h))}22%{transform:scaleY(calc(var(--h)*.55))}26%,100%{transform:scaleY(0)}}
.t-mythic .plate{overflow:hidden}
.plate-star{animation-delay:4.6s}
.hc::after{content:"";position:absolute;inset:0;border-radius:28px 0 0 28px;padding:3px;background:conic-gradient(from var(--b),#fff 0,#ffd36b 25deg,#ff5c9a 55deg,transparent 100deg,transparent 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;animation:pr 8s linear 4.6s infinite;pointer-events:none}
.hc{position:absolute;left:0;top:0;bottom:0;width:292px;z-index:2;pointer-events:none;border-radius:28px 0 0 28px;animation:hg 8s ease-in-out 4.6s infinite}
@keyframes hg{0%,10%,44%,100%{box-shadow:inset 0 0 0 0 #ff5c9a00,inset 0 0 0 0 #ffd36b00,0 0 0 0 #ff5c9a00}16%{box-shadow:inset 0 0 34px 4px #ff5c9acc,inset 0 0 80px #ffd36b44,0 0 30px 6px #ff5c9a99}24%{box-shadow:inset 0 0 24px 3px #ff5c9a88,inset 0 0 56px #ffd36b30,0 0 20px 4px #ff5c9a66}32%{box-shadow:inset 0 0 14px 1px #ff5c9a44,inset 0 0 30px #ffd36b18,0 0 10px 2px #ff5c9a30}}
@keyframes afx{0%,10%{transform:scaleX(0)}13%{transform:scaleX(var(--h))}16%{transform:scaleX(calc(var(--h)*.4))}19%{transform:scaleX(var(--h))}22%{transform:scaleX(calc(var(--h)*.55))}26%,100%{transform:scaleX(0)}}
#au{position:absolute;left:0;top:0;width:392px}
.af{position:absolute;display:flex}
.af.t{top:0;left:0;right:0;height:56px;transform:scaleY(-1)}
.af.b{bottom:0;left:0;right:0;height:56px}
.af.l,.af.r{top:0;bottom:0;width:56px;flex-direction:column}
.af.l{left:0}.af.r{left:292px}
.af i{flex:1;margin:0 1px;border-radius:6px 6px 0 0;background:linear-gradient(0deg,var(--c),transparent);transform-origin:bottom;transform:scaleY(0);animation:af 8s ease-in-out infinite;animation-delay:calc(2.4s + var(--d)*1s)}
.af.l i,.af.r i{margin:1px 0;border-radius:0 6px 6px 0;background:linear-gradient(90deg,var(--c),transparent);transform-origin:left;transform:scaleX(0);animation-name:afx}
/* ===== TIER: fitur dimatikan sesuai rank (.ltN = rank di bawah N) ===== */
.tiers{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:900px;margin:0 auto 12px}
.tiers button{border:0;border-radius:999px;padding:7px 13px;font:700 13px "Zen Maru Gothic",sans-serif;cursor:pointer;background:#ffffff1f;color:var(--page-ink)}
.tiers button.on{background:#ff5c9a;color:#fff}
#card.lt1::after{display:none}
@keyframes hg2{0%,10%,44%,100%{box-shadow:inset 0 0 0 0 #ff5c9a00,inset 0 0 0 0 #ffd36b00,0 0 0 0 #ff5c9a00}16%{box-shadow:inset 0 0 18px 1px #ff5c9a66,inset 0 0 40px #ffd36b1f,0 0 14px 2px #ff5c9a40}24%{box-shadow:inset 0 0 12px 1px #ff5c9a44,inset 0 0 28px #ffd36b14,0 0 9px 1px #ff5c9a2a}32%{box-shadow:inset 0 0 7px 0 #ff5c9a26,inset 0 0 16px #ffd36b0d,0 0 5px 1px #ff5c9a18}}
#card[data-tier="epic"] .hc{animation-name:hg2}
#card[data-tier="epic"] .hc::after{padding:2px;filter:opacity(.55)}
#card.lt6::after{background:conic-gradient(from var(--a),transparent 0 70%,#ffd36b 86%,transparent 100%)}
#card.lt4{box-shadow:none}
#card.lt2 .seg i.on{animation:none;opacity:1;background:var(--c2,#ff5c9a);box-shadow:none}
#card.lt2 .seg::after{display:none}
#card.lt3 .ring{display:none}
#card.lt4 .aura,#card.lt4 .aurora,#card.lt4 #sp,#card.lt4 .hc{display:none}
#card.lt4 .plate{animation:none;background:linear-gradient(90deg,#ffffff00,#ffffff16 50%,#ffffff00)}
#card.lt5 .crown,#card.lt5 .orb,#card.lt5 .rays,#card.lt5 .sheen,#card.lt5 .plate-star{display:none}
#card.lt5 .ava{margin-top:26px}
#card.lt6 .wings,#card.lt6 .foil,#card.lt6 .lines,#card.lt6 .flash,#card.lt6 .wave,#card.lt6 .cm,#card.lt6 .intro,#card.lt6 .ir{display:none}
#card.lt6 .side,#card.lt6 .main{animation:none}
#card.lt6 .name,#card.lt6 .role b,#card.lt6 .hero .big{background:none;-webkit-background-clip:border-box;background-clip:border-box;animation:none;filter:none;color:var(--paper)}
#card.lt6 .role b{color:var(--tc)}
#card.lt6 .seg i.on{animation-delay:calc(var(--k)*80ms + 300ms)}
#card.lt6 .hc,#card.lt6 .hc::after{animation-delay:.6s}
/* ===== ANGKA LEVEL: makin tinggi tier, makin megah ===== */
@keyframes shn{0%,55%{background-position:130% 0,0 0}100%{background-position:-30% 0,0 0}}
@keyframes gp{50%{filter:drop-shadow(0 0 24px var(--gc))}}
@keyframes rng{0%{opacity:.7;transform:translate(-50%,-50%) scale(.7)}70%,100%{opacity:0;transform:translate(-50%,-50%) scale(1.7)}}
@keyframes gt{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}
@keyframes orb{to{offset-distance:100%}}
@keyframes mhue{0%{filter:drop-shadow(0 0 16px #ff5c9acc) hue-rotate(0deg)}50%{filter:drop-shadow(0 0 30px #ffd36bcc) hue-rotate(180deg)}100%{filter:drop-shadow(0 0 16px #ff5c9acc) hue-rotate(360deg)}}
@keyframes glt{0%,93%,100%{filter:none;transform:none}94%{filter:drop-shadow(-5px 0 #ff2d6f) drop-shadow(5px 0 #00e5ff);transform:translateX(3px)}96%{filter:drop-shadow(5px 0 #ff2d6f) drop-shadow(-5px 0 #00e5ff);transform:translateX(-3px)}98%{filter:drop-shadow(-3px 0 #ff2d6f) drop-shadow(3px 0 #00e5ff);transform:none}}
#card[data-tier="warrior"]{--g1:#fff;--g2:#fff;--g3:#e3dcff;--gc:#ffffff00}
#card[data-tier="elite"]{--g1:#fff;--g2:#d5deef;--g3:#8fa0c0;--gc:#c9d3e6}
#card[data-tier="master"]{--g1:#e6fff6;--g2:#7ff0c8;--g3:#2fd6a3;--gc:#7ff0c8}
#card[data-tier="grandmaster"]{--g1:#f3edff;--g2:#b9a7ff;--g3:#7a5cff;--gc:#b9a7ff}
#card[data-tier="epic"]{--g1:#ffe3f0;--g2:#ff9cc2;--g3:#ff5c9a;--gc:#ff7fb4}
#card[data-tier="legend"]{--g1:#fff3c4;--g2:#ffd36b;--g3:#e48a12;--gc:#ffd36b}
#card[data-tier="mythic"]{--g1:#fff;--g2:#ffe49a;--g3:#ff8fbd;--gc:#ff5c9a}
#card[data-tier] .hero .big{position:relative;display:block;min-width:170px;background:none;-webkit-background-clip:border-box;background-clip:border-box;color:inherit;filter:none;animation:none}
.big .num{display:inline-block;padding:.02em .12em .02em 0;margin-right:-.12em;background:linear-gradient(180deg,var(--g1),var(--g2) 55%,var(--g3));-webkit-background-clip:text;background-clip:text;color:transparent}
#card:not(.lt1) .big .num{background:linear-gradient(105deg,transparent 42%,#ffffffcc 50%,transparent 58%) 130% 0/260% 100% no-repeat,linear-gradient(180deg,var(--g1),var(--g2) 55%,var(--g3));-webkit-background-clip:text;background-clip:text;animation:shn 4.5s ease-in-out infinite}
#card:not(.lt2) .big .num{filter:drop-shadow(0 0 10px var(--gc));animation:shn 4.5s ease-in-out infinite,gp 3s ease-in-out infinite}
.nw{position:relative;display:inline-block;vertical-align:top}
.nw::before,.nw::after{content:"";position:absolute;left:50%;top:50%;width:115%;height:150%;border:2px solid var(--gc);border-radius:50%;opacity:0;pointer-events:none;z-index:-1;animation:rng 3.2s ease-out infinite}
.nw::after{animation-delay:1.6s}
#card.lt3 .nw::before,#card.lt3 .nw::after,#card.lt4 .nw::after{display:none}
#card[data-tier] .big .num.odo{display:inline-flex;background:none;-webkit-background-clip:border-box;background-clip:border-box;color:inherit}
.dg{display:inline-block;height:.85em;overflow:hidden;vertical-align:top}
.dg .st{display:block}
.dg .st em{display:block;height:.85em;line-height:.85em;font-style:normal;background:linear-gradient(180deg,var(--g1),var(--g2) 55%,var(--g3));-webkit-background-clip:text;background-clip:text;color:transparent}
.gl{position:absolute;left:var(--x);top:var(--y);width:.2em;height:.2em;margin:-.1em;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:0;animation:gt 2.4s ease-in-out infinite;animation-delay:var(--d);pointer-events:none}
.halo{position:absolute;left:-12%;top:-35%;width:135%;height:170%;border-radius:50%;background:radial-gradient(closest-side,var(--gc),transparent 70%);opacity:.35;animation:pulse 3s ease-in-out infinite;pointer-events:none;z-index:-1}
.obt{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.obt i{position:absolute;left:0;top:0;width:10px;height:10px;margin:-5px;border-radius:50%;background:#fff;box-shadow:0 0 10px 3px #ffd36b,0 0 22px 7px #ff5c9a;offset-path:path('M -29 36 A 112 62 0 1 1 195 36 A 112 62 0 1 1 -29 36 Z');offset-rotate:0deg;animation:orb 4.5s linear infinite}
.obt i:nth-child(2){width:7px;height:7px;margin:-3.5px;opacity:.7;animation-delay:-.1s}
.obt i:nth-child(3){width:5px;height:5px;margin:-2.5px;opacity:.45;animation-delay:-.2s}
#card:not(.lt6) .big .num{animation:shn 4.5s ease-in-out infinite,mhue 8s linear infinite}
#card:not(.lt6) .hero .big{animation:glt 7s infinite}
.guild .gfull{display:flex;align-items:center;gap:16px}
.gem{flex:none;position:relative;width:108px;height:128px;margin:14px 14px 6px 34px}
.gem svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 4px 10px var(--sg))}
.gem[data-gs="1"]{--s1:#ffd9b0;--s2:#cd7f32;--s3:#7a4318;--sg:#cd7f3266}
.gem[data-gs="2"]{--s1:#fff;--s2:#c9d3e6;--s3:#7e8cab;--sg:#c9d3e688}
.gem[data-gs="3"]{--s1:#fff3c4;--s2:#ffd36b;--s3:#e48a12;--sg:#ffd36bcc}
.gem[data-gs="4"]{--s1:#fff;--s2:#ff9cc2;--s3:#7a5cff;--sg:#ff5c9acc}
.gs{display:none}
.gem[data-gs="1"] .gs1,.gem[data-gs="2"] .gs2,.gem[data-gs="3"] .gs3,.gem[data-gs="4"] .gs4{display:inline}
.g-bs{transform-origin:70px 80px;animation:rot 24s linear infinite}
@keyframes gshine{0%,55%{transform:translateX(0) skewX(-18deg)}100%{transform:translateX(240px) skewX(-18deg)}}
@keyframes gwl{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(7deg)}}
@keyframes gwr{0%,100%{transform:rotate(2deg)}50%{transform:rotate(-7deg)}}
@keyframes gcr{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes ghue{from{filter:drop-shadow(0 4px 12px var(--sg)) hue-rotate(0deg)}to{filter:drop-shadow(0 4px 12px var(--sg)) hue-rotate(360deg)}}
.g-shine{opacity:.5;animation:gshine 4.5s ease-in-out infinite}
.g-wing.l{transform-origin:28px 70px;animation:gwl 3.4s ease-in-out infinite}
.g-wing.r{transform-origin:112px 70px;animation:gwr 3.4s ease-in-out infinite}
.g-crown{transform-origin:70px 28px;animation:gcr 3s ease-in-out infinite}
.g-ring{transform-origin:70px 80px;animation:rot 14s linear infinite reverse}
.g-rays{transform-origin:70px 80px;animation:rot 40s linear infinite}
.g-orb{transform-origin:70px 80px;animation:rot 5s linear infinite}
@keyframes gwt{0%,100%{opacity:.7}50%{opacity:1}}
.g-wing polygon{animation:gwt 3s ease-in-out infinite}
.g-wing polygon:nth-child(2){animation-delay:.4s}.g-wing polygon:nth-child(3){animation-delay:.8s}.g-wing polygon:nth-child(4){animation-delay:1.2s}.g-wing polygon:nth-child(5){animation-delay:1.6s}
.gem[data-gs="4"] svg{animation:ghue 8s linear infinite}
.g-sp use{transform-box:fill-box;transform-origin:center;animation:tw 2s ease-in-out infinite}
.gstg{display:inline-block;margin:6px 0 0 6px;font-size:12px;font-weight:700;padding:2px 9px;border-radius:99px;border:1px solid var(--s2);color:var(--s1)}

.gtx{flex:1;min-width:0}
.gtx h3{margin:0 0 4px}
.gname{display:block;font:800 21px "Bricolage Grotesque",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.grole{display:inline-block;margin-top:6px;font-size:12px;font-weight:700;padding:3px 10px;border-radius:99px;background:#ffd36b;color:#3b2a00}
.gst{display:flex;gap:18px;text-align:right}
.gst small{display:block;font-size:11px;color:var(--mute)}
.gst b{display:block;font-size:16px;margin-top:2px}
.gnone{display:none;color:var(--mute);font-size:14px}
.gnone h3{margin:0 0 6px}
.guild.empty .gfull{display:none}.guild.empty .gnone{display:block}
.pill.bad{background:#ff5c9a2e;color:#ff9cc2}
.ava .pic{overflow:hidden}
.ava .pic img{width:100%;height:100%;object-fit:cover;display:block}
.plate .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.about{overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce){.t-mythic *,.t-mythic::after{animation:none!important}.seg i.on{opacity:1}.intro{display:none}}
</style>
</head>
<body>
<div id="stage">
<div id="card" class="t-mythic" data-tier="mythic">

  <div class="aurora" aria-hidden="true"></div>
  <div class="intro" aria-hidden="true">
    <canvas id="wp"></canvas><div class="vig"></div>
    <svg class="stl" viewBox="0 0 24 24"><path pathLength="100" d="M12 1.5l3 7.3 7.9.7-6 5.2 1.8 7.7L12 18.3 5.3 22.4l1.8-7.7-6-5.2 7.9-.7z"/></svg>
    <div class="lad"><div class="lt"><b style="--c:#8c86a8">WARRIOR</b><b style="--c:#9fd2ff">ELITE</b><b style="--c:#7ff0c8">MASTER</b><b style="--c:#b9a7ff">GRANDMASTER</b><b style="--c:#ff9cc2">EPIC</b><b style="--c:#ffd36b">LEGEND</b><b class="m">MYTHIC</b></div></div>
    <div class="lv">LEVEL <span id="lvn">1</span></div>
    <div class="burst"></div><div class="iw"></div><div class="iw w2"></div><div class="flashi"></div>
    <div class="sub">ASCENSION UNLOCKED</div>
  </div>
  <div class="ir" aria-hidden="true"></div>
  <canvas id="sp" aria-hidden="true"></canvas>

  <aside class="side">
    <div class="ava">
      <div class="rays"></div>
      <svg class="wings" viewBox="0 0 292 220" aria-hidden="true">
        <defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#ffc2dc" stop-opacity=".8"/><stop offset="1" stop-color="#ff5c9a" stop-opacity=".25"/></linearGradient><symbol id="ft" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 10C20 0 70 0 100 10C70 20 20 20 0 10Z"/></symbol></defs>
        <g class="wing l" fill="url(#wg)"><use href="#ft" x="110" y="106" width="100" height="24" transform="rotate(175 110 118)"/><use href="#ft" x="110" y="106" width="98" height="24" transform="rotate(195 110 118)"/><use href="#ft" x="110" y="107" width="92" height="22" transform="rotate(215 110 118)"/><use href="#ft" x="110" y="108" width="82" height="20" transform="rotate(235 110 118)"/><use href="#ft" x="110" y="110" width="66" height="16" transform="rotate(252 110 118)"/></g>
        <g class="wing r" fill="url(#wg)"><use href="#ft" x="182" y="106" width="100" height="24" transform="rotate(5 182 118)"/><use href="#ft" x="182" y="106" width="98" height="24" transform="rotate(-15 182 118)"/><use href="#ft" x="182" y="107" width="92" height="22" transform="rotate(-35 182 118)"/><use href="#ft" x="182" y="108" width="82" height="20" transform="rotate(-55 182 118)"/><use href="#ft" x="182" y="110" width="66" height="16" transform="rotate(-72 182 118)"/></g>
      </svg>
      <div class="aura"></div>
      <div class="ring"></div>
      <div class="orb" style="inset:-22px;--d:7s;--c:#ffd36b"><i></i><b></b></div>
      <div class="orb" style="inset:-36px;--d:11s;--c:#ff5c9a;animation-direction:reverse"><i></i><b></b></div>
      <div class="orb" style="inset:-50px;--d:16s;--c:#6fe3ff"><i></i><b></b></div>
      <svg class="crown" viewBox="0 0 100 64" aria-hidden="true">
        <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".55" stop-color="#ffc83d"/><stop offset="1" stop-color="#e48a12"/></linearGradient></defs>
        <path d="M10 54 L5 16 L31 36 L50 8 L69 36 L95 16 L90 54 Z" fill="url(#cg)"/>
        <rect x="10" y="53" width="80" height="8" rx="4" fill="#ffb83d"/>
        <circle cx="50" cy="42" r="4.5" fill="#ff5c9a"/><circle cx="28" cy="46" r="3" fill="#6fe3ff"/><circle cx="72" cy="46" r="3" fill="#6fe3ff"/>
        <use class="g" href="#st" x="-3" y="8" width="16" height="16" fill="#fff"/><use class="g" href="#st" x="42" y="0" width="16" height="16" fill="#fff"/><use class="g" href="#st" x="87" y="8" width="16" height="16" fill="#fff"/>
      </svg>
      <div class="pic" data-f="pp">S</div>
      <div class="lvl" data-f="level-badge">Lv 101</div>
    </div>
    <div class="plate">
      <h1 class="name" data-f="name">SeaItsukiNakano</h1>
      <span class="tag" data-f="tag">@6281234567890</span>
      <svg class="plate-star" aria-hidden="true"><use href="#st" width="92" height="92"/></svg>
    </div>
    <p class="about" data-f="about">“Bot-nya lagi tidur, jangan dibangunin.”</p>
    <div class="pills">
      <span class="pill owner" data-f="status">Owner</span>
      <span class="pill ok" data-f="registered">Terdaftar</span>
      <span class="pill ok" data-f="banned">Tidak diban</span>
    </div>
    <div class="role">
      <b data-f="role">Mythic</b>
      <span data-f="number">Nomor 6281234567890</span>
    </div>
  </aside>

  <main class="main">
    <section class="hero">
      <div class="big" data-f="level" data-count="101"><span class="nw"><span class="num">101</span></span></div>
      <div class="meta">
        <div class="l1"><span>Level</span><b data-f="exp">2.010.000 / 2.020.000 exp</b></div>
        <div class="seg" data-v="2010000" data-max="2020000" data-n="12"></div>
      </div>
    </section>

    <section class="vitals">
      <div class="vital"><div class="t"><span>Health</span><b data-f="health">1.020 / 1.100</b></div><div class="seg" data-v="1020" data-max="1100" data-n="8" style="--c1:#ffb3b3;--c2:#ff5c5c"></div></div>
      <div class="vital"><div class="t"><span>Mana</span><b data-f="mana">560 / 600</b></div><div class="seg" data-v="560" data-max="600" data-n="8" style="--c1:#b9e2ff;--c2:#4da3ff"></div></div>
      <div class="vital"><div class="t"><span>Stamina</span><b data-f="stamina">600 / 600</b></div><div class="seg" data-v="600" data-max="600" data-n="8" style="--c1:#c6ffe9;--c2:#2fd6a3"></div></div>
    </section>

    <section class="grid2">
      <div class="box coin">
        <h3>Aset</h3>
        <div class="row"><span>Koin</span><b data-f="koin">Rp 9.850.000.000</b></div>
        <div class="row"><span>Bank</span><b data-f="bank">Rp 41.200.000.000</b></div>
        <div class="row"><span>Energi</span><b data-f="energi">∞ Unlimited</b></div>
        <div class="row"><span>Inventory</span><b data-f="inventory">64 item</b></div>
        <div class="row"><span>Pasangan</span><b data-f="spouse">@6289876543210</b></div>
      </div>
      <div class="box">
        <h3>Registrasi</h3>
        <div class="row"><span>Nama</span><b data-f="regName">Sea</b></div>
        <div class="row"><span>Umur</span><b data-f="regAge">19 tahun</b></div>
        <div class="row"><span>Gender</span><b data-f="regGender">Laki-laki ♂️</b></div>
        <h3 style="display:none">Guild</h3>
        <div class="row"><span>Terdaftar</span><b data-f="registered2">Ya ✅</b></div>
        <div class="row"><span>Status</span><b data-f="status2">Owner</b></div>
      </div>
    </section>

    <section class="box guild" id="guildBox">
      <div class="gfull">
        <div class="gem" id="gem" data-gs="2"><svg viewBox="0 0 140 166" aria-hidden="true">
          <defs>
            <linearGradient id="gsb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--s1)"/><stop offset=".55" style="stop-color:var(--s2)"/><stop offset="1" style="stop-color:var(--s3)"/></linearGradient>
            <linearGradient id="gcl" x1="1" y1="0" x2="0" y2="0"><stop offset="0" style="stop-color:var(--s1)" stop-opacity=".95"/><stop offset="1" style="stop-color:var(--s2)" stop-opacity=".18"/></linearGradient>
            <linearGradient id="gcr2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--s1)" stop-opacity=".95"/><stop offset="1" style="stop-color:var(--s2)" stop-opacity=".18"/></linearGradient>
            <clipPath id="gcp1"><circle cx="70" cy="80" r="52"/></clipPath>
            <clipPath id="gscp"><path d="M70 26 L112 38 L112 80 C112 108 92 126 70 136 C48 126 28 108 28 80 L28 38 Z"/></clipPath>
            <clipPath id="gcp3"><polygon points="70.0,26.0 116.8,53.0 116.8,107.0 70.0,134.0 23.2,107.0 23.2,53.0"/></clipPath>
            <clipPath id="gcp4"><polygon points="70.0,20.0 82.6,49.5 112.4,37.6 100.5,67.4 130.0,80.0 100.5,92.6 112.4,122.4 82.6,110.5 70.0,140.0 57.4,110.5 27.6,122.4 39.5,92.6 10.0,80.0 39.5,67.4 27.6,37.6 57.4,49.5"/></clipPath>
            <symbol id="gstar" viewBox="0 0 24 24"><path d="M12 1.5l3 7.3 7.9.7-6 5.2 1.8 7.7L12 18.3 5.3 22.4l1.8-7.7-6-5.2 7.9-.7z"/></symbol>
            <g id="gsword"><path d="M-3.5 -64 L0 -74 L3.5 -64 L3.5 10 L-3.5 10 Z" fill="url(#gsb)"/><rect x="-13" y="10" width="26" height="5" rx="2.5" fill="url(#gsb)"/><rect x="-2.5" y="15" width="5" height="16" style="fill:var(--s3)"/><circle cy="34" r="4.5" fill="url(#gsb)"/></g>
            <path id="gtri" d="M70 80 L65 0 L75 0 Z"/>
            <path id="gdia" d="M70 -2 L74 2 L70 6 L66 2 Z" style="fill:var(--s1)"/>
            <line id="gray" x1="70" y1="40" x2="70" y2="47"/>
          </defs>

          <g class="gs gs1">
            <circle cx="70" cy="80" r="52" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2.5"/>
            <circle cx="70" cy="80" r="41" fill="#150f2e" style="stroke:var(--s3)" stroke-width="1.5"/>
            <circle cx="70" cy="80" r="33" fill="none" style="stroke:var(--s2)" stroke-width="1.6" stroke-dasharray="3 5"/>
            <g style="fill:var(--s1)"><circle cx="117.0" cy="80.0" r="2.4"/><circle cx="103.2" cy="113.2" r="2.4"/><circle cx="70.0" cy="127.0" r="2.4"/><circle cx="36.8" cy="113.2" r="2.4"/><circle cx="23.0" cy="80.0" r="2.4"/><circle cx="36.8" cy="46.8" r="2.4"/><circle cx="70.0" cy="33.0" r="2.4"/><circle cx="103.2" cy="46.8" r="2.4"/></g>
            <circle cx="70" cy="80" r="18" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2"/>
            <use href="#gstar" x="58" y="68" width="24" height="24" fill="#150f2e"/>
          </g>

          <g class="gs gs2">
            <g class="g-sw"><use href="#gsword" transform="translate(70 100) rotate(38)"/><use href="#gsword" transform="translate(70 100) rotate(-38)"/></g>
            <path d="M28 38 L22 22 L40 33 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M112 38 L118 22 L100 33 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M70 26 L112 38 L112 80 C112 108 92 126 70 136 C48 126 28 108 28 80 L28 38 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>
            <g clip-path="url(#gscp)"><path d="M70 26 L28 38 L28 80 C28 108 48 126 70 136 Z" fill="#fff" opacity=".16"/><path d="M70 26 L112 38 L112 80 C112 108 92 126 70 136 Z" fill="#000" opacity=".16"/></g>
            <path d="M70 36 L102 45 L102 79 C102 100 86 114 70 122 C54 114 38 100 38 79 L38 45 Z" fill="#150f2e" style="stroke:var(--s3)" stroke-width="1.5"/>
            <g fill="none" style="stroke:var(--s2)" stroke-width="2.4" stroke-linecap="round"><use href="#gray"/><use href="#gray" transform="rotate(30 70 74)"/><use href="#gray" transform="rotate(60 70 74)"/><use href="#gray" transform="rotate(90 70 74)"/><use href="#gray" transform="rotate(120 70 74)"/><use href="#gray" transform="rotate(150 70 74)"/><use href="#gray" transform="rotate(180 70 74)"/><use href="#gray" transform="rotate(210 70 74)"/><use href="#gray" transform="rotate(240 70 74)"/><use href="#gray" transform="rotate(270 70 74)"/><use href="#gray" transform="rotate(300 70 74)"/><use href="#gray" transform="rotate(330 70 74)"/></g>
            <circle cx="70" cy="74" r="24" fill="#0f0a24" style="stroke:var(--s1)" stroke-width="2"/>
            <use href="#gstar" x="52" y="56" width="36" height="36" fill="url(#gsb)"/>
            <path d="M46 100 L70 112 L94 100" fill="none" style="stroke:var(--s2)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M51 107 L70 117 L89 107" fill="none" style="stroke:var(--s1)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
            <path d="M70 31 L74.500 37 L70 44 L65.500 37 Z" fill="#ff5c9a" style="stroke:var(--s1)" stroke-width="1"/>
            <g style="fill:var(--s1)"><circle cx="36" cy="46" r="2"/><circle cx="104" cy="46" r="2"/><circle cx="34" cy="72" r="2"/><circle cx="106" cy="72" r="2"/><circle cx="44" cy="102" r="2"/><circle cx="96" cy="102" r="2"/></g>
            <g clip-path="url(#gscp)"><rect class="g-shine" x="-60" y="0" width="30" height="160" fill="#fff"/></g>
          </g>

          <g class="gs gs3">
            <g class="g-wing l" stroke-width=".8" stroke-linejoin="round" style="stroke:var(--s1)" fill="url(#gcl)"><polygon points="26,72 -32,60 22,80"/><polygon points="26,70 -30,38 20,76"/><polygon points="28,66 -16,18 22,74"/><polygon points="32,62 4,2 28,72"/><polygon points="38,60 30,-6 34,70"/></g>
            <g class="g-wing r" stroke-width=".8" stroke-linejoin="round" style="stroke:var(--s1)" fill="url(#gcr2)"><polygon points="114,72 172,60 118,80"/><polygon points="114,70 170,38 120,76"/><polygon points="112,66 156,18 118,74"/><polygon points="108,62 136,2 112,72"/><polygon points="102,60 110,-6 106,70"/></g>
            <polygon points="70.0,26.0 116.8,53.0 116.8,107.0 70.0,134.0 23.2,107.0 23.2,53.0" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>
            <polygon points="70.0,36.0 108.1,58.0 108.1,102.0 70.0,124.0 31.9,102.0 31.9,58.0" fill="#150f2e" style="stroke:var(--s3)" stroke-width="1.5" stroke-linejoin="round"/>
            <path d="M70 48 L96 80 L70 112 L44 80 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2" stroke-linejoin="round"/>
            <path d="M70 58 L88 80 L70 102 L52 80 Z" fill="#150f2e"/>
            <use href="#gstar" x="55" y="65" width="30" height="30" fill="url(#gsb)"/>
            <circle cx="70.0" cy="26.0" r="3.2" fill="#ff5c9a"/><circle cx="116.8" cy="53.0" r="3.2" fill="#6fe3ff"/><circle cx="116.8" cy="107.0" r="3.2" fill="#ff5c9a"/><circle cx="70.0" cy="134.0" r="3.2" fill="#6fe3ff"/><circle cx="23.2" cy="107.0" r="3.2" fill="#ff5c9a"/><circle cx="23.2" cy="53.0" r="3.2" fill="#6fe3ff"/>
            <g clip-path="url(#gcp3)"><rect class="g-shine" x="-60" y="0" width="30" height="160" fill="#fff"/></g>
            <g class="g-crown"><path d="M50 28 L46 8 L58 18 L70 2 L82 18 L94 8 L90 28 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="1.5" stroke-linejoin="round"/><circle cx="70" cy="12" r="3.200" fill="#ff5c9a"/><circle cx="55" cy="20" r="2" fill="#6fe3ff"/><circle cx="85" cy="20" r="2" fill="#6fe3ff"/></g>
            <g class="g-sp"><use href="#gstar" x="4" y="26" width="14" height="14" fill="#fff"/><use href="#gstar" x="122" y="18" width="11" height="11" fill="#fff" style="animation-delay:.7s"/><use href="#gstar" x="120" y="104" width="13" height="13" fill="#fff" style="animation-delay:1.3s"/><use href="#gstar" x="8" y="108" width="10" height="10" fill="#fff" style="animation-delay:1.9s"/></g>
          </g>

          <g class="gs gs4">
            <g class="g-rays" fill="#fff" opacity=".12"><use href="#gtri"/><use href="#gtri" transform="rotate(30 70 80)"/><use href="#gtri" transform="rotate(60 70 80)"/><use href="#gtri" transform="rotate(90 70 80)"/><use href="#gtri" transform="rotate(120 70 80)"/><use href="#gtri" transform="rotate(150 70 80)"/><use href="#gtri" transform="rotate(180 70 80)"/><use href="#gtri" transform="rotate(210 70 80)"/><use href="#gtri" transform="rotate(240 70 80)"/><use href="#gtri" transform="rotate(270 70 80)"/><use href="#gtri" transform="rotate(300 70 80)"/><use href="#gtri" transform="rotate(330 70 80)"/></g>
            <g class="g-ring"><circle cx="70" cy="80" r="78" fill="none" style="stroke:var(--s1)" stroke-width="1.4" stroke-dasharray="2 8"/><use href="#gdia"/><use href="#gdia" transform="rotate(120 70 80)"/><use href="#gdia" transform="rotate(240 70 80)"/></g>
            <g class="g-orb"><circle cx="70" cy="2" r="4" fill="#fff" style="filter:drop-shadow(0 0 5px var(--s2))"/></g>
            <polygon class="g-bs" points="96.0,17.2 96.9,53.1 132.8,54.0 108.0,80.0 132.8,106.0 96.9,106.9 96.0,142.8 70.0,118.0 44.0,142.8 43.1,106.9 7.2,106.0 32.0,80.0 7.2,54.0 43.1,53.1 44.0,17.2 70.0,42.0" fill="url(#gsb)" opacity=".55" style="stroke:var(--s1)" stroke-width="1.5" stroke-linejoin="round"/>
            <polygon points="70.0,20.0 82.6,49.5 112.4,37.6 100.5,67.4 130.0,80.0 100.5,92.6 112.4,122.4 82.6,110.5 70.0,140.0 57.4,110.5 27.6,122.4 39.5,92.6 10.0,80.0 39.5,67.4 27.6,37.6 57.4,49.5" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>
            <circle cx="70" cy="80" r="31" fill="#150f2e" style="stroke:var(--s3)" stroke-width="1.5"/>
            <circle cx="70" cy="80" r="26" fill="none" style="stroke:var(--s2)" stroke-width="1.4" stroke-dasharray="2 4"/>
            <use href="#gstar" x="50" y="60" width="40" height="40" fill="url(#gsb)"/>
            <circle cx="70.0" cy="20.0" r="3" fill="#ff5c9a"/><circle cx="112.4" cy="37.6" r="3" fill="#6fe3ff"/><circle cx="130.0" cy="80.0" r="3" fill="#ff5c9a"/><circle cx="112.4" cy="122.4" r="3" fill="#6fe3ff"/><circle cx="70.0" cy="140.0" r="3" fill="#ff5c9a"/><circle cx="27.6" cy="122.4" r="3" fill="#6fe3ff"/><circle cx="10.0" cy="80.0" r="3" fill="#ff5c9a"/><circle cx="27.6" cy="37.6" r="3" fill="#6fe3ff"/>
            <g clip-path="url(#gcp4)"><rect class="g-shine" x="-60" y="0" width="30" height="160" fill="#fff"/></g>
            <g class="g-sp"><use href="#gstar" x="4" y="26" width="14" height="14" fill="#fff"/><use href="#gstar" x="122" y="18" width="11" height="11" fill="#fff" style="animation-delay:.7s"/><use href="#gstar" x="120" y="104" width="13" height="13" fill="#fff" style="animation-delay:1.3s"/><use href="#gstar" x="8" y="108" width="10" height="10" fill="#fff" style="animation-delay:1.9s"/></g>
          </g>

          <g class="g-rib"><path d="M24 134 L116 134 L108 146 L116 158 L24 158 L32 146 Z" fill="url(#gsb)" style="stroke:var(--s1)" stroke-width="1.5" stroke-linejoin="round"/><text id="gemLv" x="70" y="151" text-anchor="middle" font-size="14" font-weight="800" fill="#150f2e" font-family="Bricolage Grotesque,ui-rounded,system-ui,sans-serif">LV 7</text></g>
        </svg></div>
        <div class="gtx"><h3>Guild</h3><b class="gname" data-f="guildName">Starlight Unit</b><span class="grole" data-f="guildRole">👑 Leader</span><span class="gstg" id="gstg">Perak</span></div>
        <div class="gst"><div><small>Member</small><b data-f="guildMembers">12 / 50</b></div><div><small>Level</small><b data-f="guildLevel">7</b></div><div><small>Treasury</small><b data-f="guildTreasury">2,4 jt</b></div></div>
      </div>
      <div class="gnone"><h3>Guild</h3><span data-f="guildNone">Belum gabung guild · ketik .guild create atau .guild join</span></div>
    </section>

    <section class="box">
      <div class="sub" style="margin-top:0">Fitur terbuka · <span data-f="unlockedCount">12</span></div>
      <div class="chips" data-f="unlocked"><span class="chip">ai-image</span><span class="chip">upscale</span><span class="chip">tts</span><span class="chip">removebg</span><span class="chip">brat</span><span class="chip more">+7 lagi</span></div>
      <div class="sub">Akses khusus · <span data-f="accessCount">3</span></div>
      <div class="chips" data-f="access"><span class="chip">beta-tester</span><span class="chip">api-key</span><span class="chip">vip-lounge</span></div>
    </section>

    <section class="foot">
      <div>Bergabung<b data-f="joined">14 Februari 2025</b></div>
      <div>Member sejak<b data-f="since">1 tahun 9 bulan</b></div>
      <div>Terakhir aktif<b data-f="lastSeen">27 Nov 2026, 14.05</b></div>
    </section>
  </main>

  <div class="hc" aria-hidden="true"><canvas id="au"></canvas></div>

  <div class="fx" aria-hidden="true">
    <svg width="0" height="0" style="position:absolute"><symbol id="st" viewBox="0 0 24 24"><path d="M12 1.5l3 7.3 7.9.7-6 5.2 1.8 7.7L12 18.300 5.300 22.400l1.800-7.700-6-5.200 7.900-.7z"/></symbol></svg>
    <div class="foil"></div><div class="sheen"></div>
    <div class="flash"></div><div class="lines"></div>
    <div class="wave"></div><div class="wave w2"></div>
    <div class="cm" style="--i:6;--f:#6fe3ff;--o:.12"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:5;--f:#6fe3ff;--o:.2"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:4;--f:#b9a7ff;--o:.3"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:3;--f:#ff5c9a;--o:.42"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:2;--f:#ff9cc2;--o:.55"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:1;--f:#ffd36b;--o:.7"><svg><use href="#st" width="420" height="420"/></svg></div>
    <div class="cm" style="--i:0;--f:#fff2c9;--o:1"><svg><use href="#st" width="420" height="420"/></svg></div>
  </div>

</div>
</div>


<script>
/* data profil asli dari bot + tier (diisi server) */
var RK=__RK__,D=__DATA__;
(function(){
  var card=document.getElementById('card');
  for(var n=1;n<=6;n++)if(RK<n)card.classList.add('lt'+n);
  var TN=['warrior','elite','master','grandmaster','epic','legend','mythic'],TC=['#8c86a8','#9fd2ff','#7ff0c8','#b9a7ff','#ff9cc2','#ffd36b','#ffd36b'];
  card.dataset.tier=TN[RK];card.style.setProperty('--tc',TC[RK]);
  function q(f){return document.querySelector('[data-f="'+f+'"]')}
  function t(f,v){var e=q(f);if(e)e.textContent=v}
  t('name',D.name);t('tag',D.tag);t('about',D.about);t('number','Nomor '+D.number);
  t('status',D.status);q('status').className='pill'+(D.status==='Free'?'':' owner');
  t('registered',D.isRegistered?'Terdaftar':'Belum daftar');q('registered').className='pill'+(D.isRegistered?' ok':'');
  t('banned',D.isBanned?'Diban ⚠️':'Tidak diban');q('banned').className='pill '+(D.isBanned?'bad':'ok');
  t('role',D.role);t('level-badge','Lv '+D.level);
  var lv=q('level');lv.dataset.count=D.level;lv.querySelector('.num').textContent=D.level;
  t('exp',D.expText);
  var ex=document.querySelector('.hero .seg');ex.dataset.v=D.exp;ex.dataset.max=D.expTarget;
  t('health',D.healthText);t('mana',D.manaText);t('stamina',D.staminaText);
  var vs=document.querySelectorAll('.vital .seg');
  vs[0].dataset.v=D.health;vs[0].dataset.max=D.maxHealth;vs[1].dataset.v=D.mana;vs[1].dataset.max=D.maxMana;vs[2].dataset.v=D.stamina;vs[2].dataset.max=D.maxStamina;
  t('koin',D.koin);t('bank',D.bank);t('energi',D.energi);t('inventory',D.inventory);
  if(D.spouse)t('spouse',D.spouse);else q('spouse').parentNode.style.display='none';
  t('regName',D.regName);t('regAge',D.regAge);t('regGender',D.regGender);
  t('registered2',D.isRegistered?'Ya ✅':'Belum');t('status2',D.status);
  t('joined',D.joined);t('since',D.since);t('lastSeen',D.lastSeen);
  function chips(f,list,total){var box=q(f);box.textContent='';
    if(!list.length){var c0=document.createElement('span');c0.className='chip more';c0.textContent='-';box.appendChild(c0);return}
    list.forEach(function(x){var c=document.createElement('span');c.className='chip';c.textContent=x;box.appendChild(c)});
    if(total>list.length){var m=document.createElement('span');m.className='chip more';m.textContent='+'+(total-list.length)+' lagi';box.appendChild(m)}}
  chips('unlocked',D.unlocked,D.unlockedCount);t('unlockedCount',D.unlockedCount);
  chips('access',D.access,D.accessCount);t('accessCount',D.accessCount);
  var pic=q('pp');
  if(D.pp){pic.textContent='';var im=new Image();im.src=D.pp;pic.appendChild(im)}else pic.textContent=(D.name||'?').charAt(0).toUpperCase();
  var GST=['','Perunggu','Perak','Emas','Legendaris'];
  function setGuild(lv){var s=lv>=20?4:lv>=10?3:lv>=5?2:1;document.getElementById('gem').dataset.gs=s;document.getElementById('gemLv').textContent='LV '+lv;document.getElementById('gstg').textContent=GST[s];t('guildLevel',lv)}
  if(D.guild){t('guildName',D.guild.name);t('guildRole',D.guild.role==='leader'?'👑 Leader':'👥 Member');t('guildMembers',D.guild.members+' / 50');t('guildTreasury',D.guild.treasury);setGuild(D.guild.level)}
  else document.getElementById('guildBox').classList.add('empty');
})();
/* angka level: hiasan sesuai tier + odometer */
(function(){
  var big=document.querySelector('.hero .nw'),num=big.querySelector('.num');
  big.dataset.t=num.textContent;
  if(RK>=4){var n=RK>=6?5:RK>=5?4:3;for(var i=0;i<n;i++){var g=document.createElement('i');g.className='gl';g.style.setProperty('--x',(8+Math.random()*84)+'%');g.style.setProperty('--y',(6+Math.random()*80)+'%');g.style.setProperty('--d',(Math.random()*2.5).toFixed(2)+'s');big.appendChild(g)}}
  if(RK>=5){var h=document.createElement('b');h.className='halo';big.appendChild(h)}
  if(RK>=6){var o=document.createElement('b');o.className='obt';o.innerHTML='<i></i><i></i><i></i>';big.appendChild(o);var ow=big.offsetWidth,oh=big.offsetHeight,rx=ow/2+30,ry=oh/2+22,cx=ow/2,cy=oh/2,pth="path('M "+(cx-rx)+" "+cy+" A "+rx+" "+ry+" 0 1 1 "+(cx+rx)+" "+cy+" A "+rx+" "+ry+" 0 1 1 "+(cx-rx)+" "+cy+" Z')";o.querySelectorAll('i').forEach(function(e){e.style.offsetPath=pth})}
})();
function scr(nm,to,delay){
  var s=String(to),n=s.length;
  nm.textContent=s.replace(/./g,'0');
  setTimeout(function(){
    var t0=performance.now(),last=0;
    (function f(now){
      var el=now-t0,lock=Math.min(n,Math.floor(el/380));
      if(now-last>55||lock>=n){
        last=now;var out='';
        for(var i=0;i<n;i++)out+=i<lock?s[i]:String(Math.floor(Math.random()*10));
        nm.textContent=out;
      }
      if(lock<n)requestAnimationFrame(f);else nm.textContent=s;
    })(t0);
  },delay);
}
function odo(nm,to,delay){
  var s=String(to);nm.textContent='';nm.classList.add('odo');
  s.split('').forEach(function(ch,i){
    var col=document.createElement('span'),st=document.createElement('span'),h='';
    col.className='dg';st.className='st';
    for(var k=0;k<20;k++)h+='<em>'+(k%10)+'</em>';
    st.innerHTML=h;col.appendChild(st);nm.appendChild(col);
    var target=10+(+ch);
    setTimeout(function(){var w0=col.getBoundingClientRect().width,t=document.createElement('span');t.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';t.textContent=ch;nm.appendChild(t);var w1=t.getBoundingClientRect().width||w0;nm.removeChild(t);col.style.width=w0+'px';void col.offsetWidth;var d=(1.2+i*.25)+'s cubic-bezier(.2,.8,.15,1)';col.style.transition='width '+d;col.style.width=w1+'px';st.style.transition='transform '+d;st.style.transform='translateY(-'+(target*.85)+'em)'},delay+i*140);
  });
}
/* api aura di tepi banner nama */
document.querySelectorAll('.af').forEach(function(el){var n=(el.classList.contains('l')||el.classList.contains('r'))?80:24;for(var i=0;i<n;i++){var b=document.createElement('i');b.style.setProperty('--h',(.45+Math.random()*1).toFixed(2));b.style.setProperty('--d',(Math.random()*.35).toFixed(2));b.style.setProperty('--c',['#ffd36b','#ff5c9a','#fff2c9','#ff9cc2'][i%4]);el.appendChild(b)}});
/* bar segmen */
document.querySelectorAll('.seg').forEach(function(el){
  var n=+el.dataset.n,v=+el.dataset.v,max=+el.dataset.max,on=Math.min(n,Math.floor(v/max*n));
  for(var i=0;i<n;i++){var s=document.createElement('i');if(i<on){s.className='on';s.style.setProperty('--k',i)}el.appendChild(s)}
});
/* hitung naik angka level */
document.querySelectorAll('[data-count]').forEach(function(el){
  var to=+el.dataset.count,t0=null,NM=el.querySelector('.num')||el;
  function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1800);NM.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)}
  if(RK<2){NM.textContent=to;return}if(RK>=3){scr(NM,to,RK<6?300:4300);return}NM.textContent='0';setTimeout(function(){requestAnimationFrame(f)},RK<6?300:4300);
});
/* partikel: bintang berkelip + bara emas naik */
(function(){
  if(RK<4)return;var cv=document.getElementById('sp'),c=cv.getContext('2d'),W=900,H=1,D=2,P=[],last=0;
  var cols=['255,211,107','255,92,154','111,227,255'];
  function size(){H=document.getElementById('card').offsetHeight;cv.width=W*D;cv.height=H*D;cv.style.height=H+'px'}
  function mk(e){return{e:e,x:Math.random()*W,y:e?H+Math.random()*H:Math.random()*H,r:e?1.5+Math.random()*2.5:2+Math.random()*4,v:e?25+Math.random()*45:0,ph:Math.random()*6.28,sp:1+Math.random()*2.5,c:e?cols[Math.random()*3|0]:'255,255,255'}}
  function star(x,y,r,a,col){
    c.fillStyle='rgba('+col+','+a+')';c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
  }
  function links(){c.lineWidth=.6;for(var i=0;i<55;i++){var a=P[i];for(var j=i+1;j<55;j++){var b=P[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<12100){c.strokeStyle='rgba(255,211,255,'+(.24*(1-d/12100))+')';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}}}
  var S=[],nx=3;
  function shoot(dt){nx-=dt;if(nx<=0){nx=1.4+Math.random()*2.2;S.push({x:Math.random()*W*1.1,y:-20,vx:-420-Math.random()*200,vy:380+Math.random()*180})}
    S=S.filter(function(s){s.x+=s.vx*dt;s.y+=s.vy*dt;var m=Math.hypot(s.vx,s.vy),tx=s.x-s.vx/m*120,ty=s.y-s.vy/m*120,g=c.createLinearGradient(s.x,s.y,tx,ty);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,92,154,0)');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(tx,ty);c.stroke();return s.y<H+40&&s.x>-140})}
  function init(){size();P=[];for(var i=0;i<55;i++)P.push(mk(0));for(i=0;i<42;i++)P.push(mk(1))}
  function frame(t){
    var dt=Math.min(.05,(t-last)/1000||0);last=t;
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
    P.forEach(function(p){
      p.ph+=dt*p.sp;
      if(p.e){p.y-=p.v*dt;p.x+=Math.sin(p.ph)*18*dt;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
        star(p.x,p.y,p.r*1.6,.35+.45*Math.abs(Math.sin(p.ph*1.3)),p.c)}
      else{p.x+=Math.cos(p.ph*.3)*6*dt;p.y+=Math.sin(p.ph*.25)*5*dt;star(p.x,p.y,p.r*(.6+.5*Math.abs(Math.sin(p.ph))),.15+.7*Math.abs(Math.sin(p.ph)),p.c)}
    });
    links();shoot(dt);if(!reduce)requestAnimationFrame(frame)
  }
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  init();requestAnimationFrame(frame);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
})();
/* intro: warp bintang, hitung level, percikan */
(function(){
  if(RK<6)return;var wp=document.getElementById('wp'),c=wp.getContext('2d'),W=900,H=1,D=1.5,S=[],t0=performance.now();
  function size(){H=document.getElementById('card').offsetHeight;wp.width=W*D;wp.height=H*D;wp.style.height=H+'px'}
  size();
  for(var i=0;i<260;i++)S.push({a:Math.random()*6.283,d:Math.random()*500+10,c:['255,255,255','255,211,107','255,92,154','111,227,255'][i%4]});
  function sp(t){if(t<.3)return .35;if(t<1.6)return .35+(t-.3)/1.3*4.6;if(t<2.75)return 4.95*Math.pow(1-(t-1.6)/1.15,2)+.1;return .1}
  function f(now){
    var t=(now-t0)/1000;if(t>4.2)return;
    var v=sp(t),cx=W/2,cy=H/2,dt=.016;
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
    S.forEach(function(s){
      var d0=s.d;s.d+=s.d*v*dt*2.2+v*1.2;
      if(s.d>900){s.d=8+Math.random()*40;s.a=Math.random()*6.283;d0=s.d}
      var ca=Math.cos(s.a),sa=Math.sin(s.a),al=Math.min(1,s.d/260);
      c.strokeStyle='rgba('+s.c+','+al*.9+')';c.lineWidth=.6+s.d/300;
      c.beginPath();c.moveTo(cx+ca*d0,cy+sa*d0);c.lineTo(cx+ca*s.d,cy+sa*s.d);c.stroke();
    });
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f);
  var n=document.getElementById('lvn'),ls=null;
  function lv(now){if(!ls)ls=now;var p=Math.min(1,Math.max(0,(now-ls)/1000-.5)/2.2),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;n.textContent=1+Math.round(100*e);if(p<1)requestAnimationFrame(lv)}
  requestAnimationFrame(lv);
  var b=document.querySelector('.burst'),cs=['#ffd36b','#ff5c9a','#fff','#6fe3ff'];
  for(var i=0;i<44;i++){var e=document.createElement('i'),a=Math.random()*6.283,r=140+Math.random()*320;e.className='sp';e.style.setProperty('--x',Math.cos(a)*r+'px');e.style.setProperty('--y',Math.sin(a)*r+'px');e.style.setProperty('--c',cs[i%4]);e.style.animationDelay=(2.75+Math.random()*.12)+'s';b.appendChild(e)}
})();
/* aura energi di border kartu kepala: partikel cahaya */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;if(RK<4)return;
  var cv=document.getElementById('au'),c=cv.getContext('2d'),D=2,W=392,H=1,PW=292,P=[],last=0,acc=0;
  function spr(r,g,b){var s=document.createElement('canvas');s.width=s.height=64;var x=s.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.25,'rgba('+r+','+g+','+b+',.6)');gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return s}
  var SP=[spr(255,211,107),spr(255,92,154),spr(190,150,255),spr(255,255,255)];
  function size(){H=document.getElementById('card').offsetHeight;cv.width=W*D;cv.height=H*D;cv.style.height=H+'px'}
  function env(T){var p=T-(RK<6?.6:4.6);if(p<0)return 0;p%=8;if(p<.8||p>2.2)return 0;if(p<1.2)return(p-.8)/.4;if(p<1.8)return 1;return(2.2-p)/.4}
  function emit(){
    var per=2*(PW+H),r=Math.random()*per,x,y,nx,ny,rise=0;
    if(r<PW){x=r;y=0;nx=0;ny=1}
    else if(r<PW+H){x=PW;y=r-PW;nx=1;ny=0;rise=1}
    else if(r<2*PW+H){x=r-PW-H;y=H;nx=0;ny=-1;rise=1}
    else{x=0;y=r-2*PW-H;nx=1;ny=0;rise=1}
    var spark=Math.random()<.22,sp=spark?110+Math.random()*120:25+Math.random()*50,life=spark?.5+Math.random()*.4:.9+Math.random()*.7;
    P.push({x:x,y:y,vx:nx*sp,vy:ny*sp-(rise?(spark?30:40+Math.random()*55):0),l:0,L:life,s:(spark?4+Math.random()*5:16+Math.random()*24)*(RK===4?.6:1),k:spark?3:Math.random()*3|0,ph:Math.random()*6.28})
  }
  function frame(t){
    var dt=Math.min(.05,(t-last)/1000||0);last=t;
    var T=t/1000,e=env(T);
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
    acc+=e*(RK===4?260:900)*dt;while(acc>=1){emit();acc--}
    P=P.filter(function(p){
      p.l+=dt;if(p.l>=p.L)return false;
      var u=p.l/p.L;p.x+=(p.vx+Math.sin(T*4+p.ph)*22)*dt;p.y+=p.vy*dt;p.vy-=10*dt;
      c.globalAlpha=Math.min(1,(1-u)*1.3)*(p.k===3?1:.8)*(RK===4?.65:1);
      var s=p.s*(1-.65*u*u);c.drawImage(SP[p.k],p.x-s,p.y-s,s*2,s*2);return true});
    c.globalAlpha=1;requestAnimationFrame(frame)
  }
  size();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);requestAnimationFrame(frame);
})();
/* skala kartu agar muat layar */
function fit(){
  var c=document.getElementById('card'),w=document.getElementById('stage');
  var s=Math.min(1,w.clientWidth/900);
  c.style.transform='scale('+s+')';w.style.height=(c.offsetHeight*s)+'px';
}
window.addEventListener('resize',fit);window.addEventListener('load',fit);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
fit();
</script>
</body>
</html>
`

function renderHtml(D, rk, fontsCss) {
    const json = JSON.stringify(D)
        .replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
    return TEMPLATE
        .replace('__RK__', () => String(rk))
        .replace('__DATA__', () => json)
        .replace('/*__FONTS__*/', () => fontsCss || '')
}

/* =========================================================
 * FALLBACK TEKS (tampilan lama) kalau HTML gagal dikirim
 * ========================================================= */
function buildCaption(c) {
    const { D, user, target, rk, userExp, levelUpExp, ownerFlag, premiumFlag } = c
    let caption = `╭━━━━━━━━━━━━━━━━━╮\n┃ 👤 *ᴜsᴇʀ ᴘʀᴏꜰɪʟᴇ*\n╰━━━━━━━━━━━━━━━━━╯\n\n`
    caption += `🏷️ Name: *${D.name}*\n🆔 Tag: @${clean(target)}\n📱 Nomor: *${D.number}*\n💬 About: _${D.about}_\n`
    caption += `👑 Status: *${ownerFlag ? 'Owner' : premiumFlag ? 'Premium' : 'Free'}*\n🚫 Banned: *${user.isBanned ? 'Ya ⚠️' : 'Tidak'}*\n\n`
    caption += `╭┈┈⬡「 📝 *ᴅᴀᴛᴀ ʀᴇɢɪsᴛʀᴀsɪ* 」\n┃ ✅ Terdaftar: *${user.isRegistered ? 'Ya' : 'Belum'}*\n`
    if (user.isRegistered) {
        caption += `┃ 🏷️ Nama Reg: *${D.regName}*\n┃ 🎂 Umur: *${D.regAge}*\n┃ ⚧ Gender: *${D.regGender}*\n`
    } else {
        caption += `┃ _Belum daftar, ketik .daftar ya~_\n`
    }
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    caption += `╭┈┈⬡「 ⚔️ *ʀᴘɢ sᴛᴀᴛs* 」\n┃ 🛡️ Role: *${D.role}*\n┃ 📊 Level: *${D.level}*\n`
    caption += `┃ 🚄 Exp: *${D.expText.replace(' exp', '')}*\n┃ ${getLevelBar(userExp, levelUpExp)}\n┃\n`
    caption += `┃ ❤️ Health: *${D.healthText}*\n┃ 💧 Mana: *${D.manaText}*\n┃ ⚡ Stamina: *${D.staminaText}*\n╰┈┈┈┈┈┈┈┈⬡\n\n`
    caption += `╭┈┈⬡「 💰 *ᴀssᴇᴛs* 」\n┃ 🪙 Koin: *${D.koin}*\n┃ 🏦 Bank: *${D.bank}*\n┃ ⚡ Energi: *${D.energi}*\n┃ 🎒 Item di Inventory: *${D.inventory}*\n`
    if (D.spouse) caption += `┃ 💑 Spouse: ${D.spouse}\n`
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    caption += `╭┈┈⬡「 🏯 *ɢᴜɪʟᴅ* 」\n`
    caption += D.guild
        ? `┃ 🏰 Nama: *${D.guild.name}*\n┃ ${D.guild.role === 'leader' ? '👑 Leader' : '👥 Member'} · Lv ${D.guild.level} · ${D.guild.members}/50\n`
        : `┃ _Belum gabung guild manapun_\n`
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    caption += `╭┈┈⬡「 🔓 *ꜰɪᴛᴜʀ & ᴀᴋsᴇs* 」\n┃ 🎁 Unlocked Features: *${D.unlockedCount}*\n`
    if (D.unlockedCount > 0) caption += `┃ ${D.unlocked.join(', ')}${D.unlockedCount > 5 ? ', ...' : ''}\n`
    caption += `┃ 🔑 Special Access: *${D.accessCount}*\n`
    if (D.accessCount > 0) caption += `┃ ${D.access.join(', ')}${D.accessCount > 5 ? ', ...' : ''}\n`
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`
    caption += `╭┈┈⬡「 🕒 *ᴀᴋᴛɪᴠɪᴛᴀs* 」\n┃ 📅 Bergabung: *${D.joined}*\n┃ ⏳ Member Sejak: *${D.since}*\n┃ 👁️ Terakhir aktif: *${D.lastSeen}*\n╰┈┈┈┈┈┈┈┈⬡`
    return caption
}

/* =========================================================
 * HANDLER
 * ========================================================= */
async function handler(m, { sock }) {
    const db = getDatabase()
    const target = m.mentionedJid?.[0] || m.quoted?.sender || m.sender

    const user = db.getUser(target) || db.setUser(target)
    if (!user) return m.reply('❌ Data user untuk nomor ini tidak bisa dibuka.')

    await m.react('👤')

    if (!user.rpg) user.rpg = {}
    const userExp = user.exp || 0
    const userLevel = Math.floor(userExp / 20000) + 1
    user.rpg.level = userLevel
    user.rpg.health = user.rpg.health || 100
    user.rpg.maxHealth = 100 + (userLevel - 1) * 10
    user.rpg.mana = user.rpg.mana || 100
    user.rpg.maxMana = 100 + (userLevel - 1) * 5
    user.rpg.stamina = user.rpg.stamina || 100
    user.rpg.maxStamina = 100 + (userLevel - 1) * 5

    const levelUpExp = userLevel * 20000
    const rk = tierIndex(userLevel)
    const ownerFlag = config.isOwner(target)
    const premiumFlag = config.isPremium(target)

    const [ppBuf, aboutText, fontsCss] = await Promise.all([
        getProfilePic(sock, target),
        getAbout(sock, target),
        loadFonts()
    ])
    const ppUri = await toDataUri(ppBuf)

    // guild (data disimpan plugin guild di db.db.data.guilds)
    let guild = null
    try {
        const g = user.rpg.guildId ? (db.db?.data?.guilds || {})[user.rpg.guildId] : null
        if (g) {
            guild = {
                name: String(g.name || 'Guild'),
                role: clean(g.leader) === clean(target) ? 'leader' : 'member',
                members: g.members?.length || 0,
                level: Number(g.level) || 1,
                treasury: compact(g.treasury || 0)
            }
        }
    } catch {}

    const unlocked = Array.isArray(user.unlockedFeatures) ? user.unlockedFeatures : []
    const access = Array.isArray(user.access) ? user.access : []
    const unlimited = ownerFlag || premiumFlag || user.energi === -1
    const since = getMemberSince(user.registeredAt)

    const D = {
        name: String(user.name || m.pushName || 'User'),
        tag: '@' + clean(target),
        number: String(user.number || clean(target)),
        about: aboutText,
        status: ownerFlag ? 'Owner' : premiumFlag ? 'Premium' : 'Free',
        isBanned: !!user.isBanned,
        isRegistered: !!user.isRegistered,
        role: ROLES[rk],
        level: userLevel,
        exp: userExp,
        expTarget: levelUpExp,
        expText: `${formatNumber(userExp)} / ${formatNumber(levelUpExp)} exp`,
        health: user.rpg.health, maxHealth: user.rpg.maxHealth,
        mana: user.rpg.mana, maxMana: user.rpg.maxMana,
        stamina: user.rpg.stamina, maxStamina: user.rpg.maxStamina,
        healthText: `${idNum(user.rpg.health)} / ${idNum(user.rpg.maxHealth)}`,
        manaText: `${idNum(user.rpg.mana)} / ${idNum(user.rpg.maxMana)}`,
        staminaText: `${idNum(user.rpg.stamina)} / ${idNum(user.rpg.maxStamina)}`,
        koin: rupiah(user.koin),
        bank: rupiah(user.rpg.bank),
        energi: unlimited ? '∞ Unlimited' : String(user.energi ?? 0),
        inventory: `${user.inventory ? Object.keys(user.inventory).length : 0} item`,
        spouse: user.rpg.spouse ? '@' + clean(user.rpg.spouse) : null,
        regName: user.regName || '-',
        regAge: user.regAge ? `${user.regAge} tahun` : '-',
        regGender: `${user.regGender || '-'} ${getGenderEmoji(user.regGender)}`.trim(),
        unlockedCount: unlocked.length,
        unlocked: unlocked.slice(0, 5).map(String),
        accessCount: access.length,
        access: access.slice(0, 5).map(String),
        joined: formatDate(user.registeredAt),
        since: since === '-' ? '-' : (since === 'Hari ini' ? since : `${since} yang lalu`),
        lastSeen: formatDateTime(user.lastSeen),
        guild,
        pp: ppUri
    }

    try {
        let html = renderHtml(D, rk, fontsCss)
        if (Buffer.byteLength(html) > 950 * 1024) html = renderHtml(D, rk, '')
        console.log('[profile] tier:', ROLES[rk], '| html KB:', Math.round(Buffer.byteLength(html) / 1024))

        const rich = new AIRich(sock)
            .setTitle('👤 PROFILE')
            .setFooter('Menyiapkan profil...')

        try {
            await rich.send(m.chat, { quoted: m, bypassDownload: false })
        } catch {
            rich.addText('Memuat...', { id: 'profile_load' })
            await rich.send(m.chat, { quoted: m, bypassDownload: false })
        }

        rich.setFooter(`${D.name} • ${D.role} Lv ${D.level}`)
        rich.addSection({
            view_model: {
                __typename: 'GenAISingleLayoutViewModel',
                primitive: {
                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                    trusted_sources: [],
                    payload: html
                }
            }
        })

        await rich.sendEdit()
        await m.react('✅')
    } catch (error) {
        console.error('[profile] kartu HTML gagal, pakai tampilan teks:', error)
        const mentions = [target]
        if (user.rpg.spouse) mentions.push(user.rpg.spouse)
        const caption = buildCaption({ D, user, target, rk, userExp, levelUpExp, ownerFlag, premiumFlag })
        const msg = { caption, mentions, image: ppBuf || { url: 'https://i.imgur.com/TuItj4L.png' } }
        await sock.sendMessage(m.chat, msg, { quoted: m })
        await m.react('⚠️')
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    _render: renderHtml
}
