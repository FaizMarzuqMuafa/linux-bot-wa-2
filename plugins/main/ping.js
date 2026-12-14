/**
 * ✧ Name     : pingui
 * ✧ Category : main
 * ✧ Edition  : KOTA ITSUKI — CYBERPUNK CITY V3
 *
 * Animated cyberpunk city system monitor for WhatsApp Rich HTML.
 * Renderer WhatsApp harus mendukung GenAI HTML primitive.
 */

'use strict'

const os = require('os')
const fs = require('fs')
const { execFileSync } = require('child_process')
const { randomUUID } = require('crypto')

const pluginConfig = {
    name: 'ping',
    alias: ['cekspeed', 'p-ui', 'ceklatency', 'sysm', 'infstatus', 'kota'],
    category: 'main',
    description: 'KOTA ITSUKI — animated cyberpunk city system monitor',
    usage: '.ping',
    example: '.ping',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const HISTORY_MAX = 24
const SAMPLE_INTERVAL = 10000
const cpuHistory = []
const ramHistory = []
let trackerStarted = false
let trackerTimer = null
let previousNet = null

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, Number(n) || 0))
const round1 = n => Math.round((Number(n) || 0) * 10) / 10

function formatSize(bytes) {
    const value = Number(bytes)
    if (!Number.isFinite(value) || value <= 0) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
    const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1)
    return (value / Math.pow(1024, index)).toFixed(1) + ' ' + units[index]
}

function formatTime(seconds) {
    let value = Math.max(0, Math.floor(Number(seconds) || 0))
    const d = Math.floor(value / 86400); value %= 86400
    const h = Math.floor(value / 3600); value %= 3600
    const m = Math.floor(value / 60)
    const s = value % 60
    if (d) return d + 'd ' + h + 'h ' + m + 'm'
    if (h) return h + 'h ' + m + 'm ' + s + 's'
    return m + 'm ' + s + 's'
}

function getCpuSnapshot() {
    const cpus = os.cpus() || []
    let total = 0
    let idle = 0
    for (const cpu of cpus) {
        for (const value of Object.values(cpu.times || {})) total += value
        idle += cpu.times?.idle || 0
    }
    return { total, idle }
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

async function getCpuPercent(sampleMs = 350) {
    try {
        const first = getCpuSnapshot()
        await sleep(sampleMs)
        const second = getCpuSnapshot()
        const total = second.total - first.total
        const idle = second.idle - first.idle
        if (total <= 0) return clamp((os.loadavg()[0] / Math.max(1, os.cpus().length)) * 100)
        return clamp(((total - idle) / total) * 100)
    } catch {
        return clamp((os.loadavg()[0] / Math.max(1, os.cpus().length)) * 100)
    }
}

function getMemoryStats() {
    const total = os.totalmem()
    const free = os.freemem()
    const used = Math.max(0, total - free)
    return { total, free, used, percent: total > 0 ? clamp(used / total * 100) : 0 }
}

function getNetworkStats() {
    let activeInterface = 'N/A'
    let totalRx = 0
    let totalTx = 0

    try {
        const interfaces = os.networkInterfaces()
        for (const [name, addresses] of Object.entries(interfaces)) {
            if (name === 'lo' || name.toLowerCase().startsWith('lo')) continue
            if ((addresses || []).some(a => a && (a.family === 'IPv4' || a.family === 4) && !a.internal)) {
                activeInterface = name
                break
            }
        }

        if (process.platform === 'linux') {
            const content = fs.readFileSync('/proc/net/dev', 'utf8')
            for (const line of content.split('\n')) {
                if (!line.includes(':')) continue
                const [rawName, rawValues] = line.split(':')
                const name = rawName.trim()
                if (name === 'lo') continue
                const values = rawValues.trim().split(/\s+/).map(Number)
                if (values.length < 9) continue
                if (activeInterface === 'N/A' || name === activeInterface) {
                    totalRx += values[0] || 0
                    totalTx += values[8] || 0
                    if (activeInterface === 'N/A') activeInterface = name
                }
            }
        }
    } catch {}

    let rxRate = 0
    let txRate = 0
    const now = Date.now()
    if (previousNet) {
        const elapsed = Math.max(0.001, (now - previousNet.time) / 1000)
        rxRate = Math.max(0, totalRx - previousNet.rx) / elapsed
        txRate = Math.max(0, totalTx - previousNet.tx) / elapsed
    }
    previousNet = { rx: totalRx, tx: totalTx, time: now }
    return { activeInterface, totalRx, totalTx, rxRate, txRate }
}

function getDiskStats() {
    try {
        if (process.platform === 'win32') {
            const output = execFileSync('wmic', [
                'logicaldisk', 'where', 'DeviceID="C:"', 'get', 'Size,FreeSpace', '/format:value'
            ], { encoding: 'utf8', timeout: 2500, stdio: ['ignore', 'pipe', 'ignore'] })
            const free = Number(output.match(/FreeSpace=(\d+)/)?.[1] || 0)
            const total = Number(output.match(/Size=(\d+)/)?.[1] || 0)
            const used = Math.max(0, total - free)
            return { total, used, free, percent: total ? clamp(used / total * 100) : 0 }
        }

        const output = execFileSync('df', ['-Pk', '/'], {
            encoding: 'utf8', timeout: 2500, stdio: ['ignore', 'pipe', 'ignore']
        })
        const row = output.trim().split('\n').slice(-1)[0].trim().split(/\s+/)
        const total = (Number(row[1]) || 0) * 1024
        const used = (Number(row[2]) || 0) * 1024
        const free = Math.max(0, total - used)
        return { total, used, free, percent: total ? clamp(used / total * 100) : 0 }
    } catch {
        return { total: 0, used: 0, free: 0, percent: 0 }
    }
}

function pushHistory(cpu, ram) {
    cpuHistory.push(clamp(cpu))
    ramHistory.push(clamp(ram))
    while (cpuHistory.length > HISTORY_MAX) cpuHistory.shift()
    while (ramHistory.length > HISTORY_MAX) ramHistory.shift()
}

async function trackerSample() {
    const ram = getMemoryStats()
    const cpu = await getCpuPercent(180)
    pushHistory(cpu, ram.percent)
}

function startTracker() {
    if (trackerStarted) return
    trackerStarted = true
    const ram = getMemoryStats()
    for (let i = 0; i < HISTORY_MAX; i++) {
        cpuHistory.push(0)
        ramHistory.push(ram.percent)
    }
    trackerSample().catch(() => {})
    trackerTimer = setInterval(() => trackerSample().catch(err => console.error('[pingui] tracker:', err)), SAMPLE_INTERVAL)
    if (typeof trackerTimer.unref === 'function') trackerTimer.unref()
}

function generateHTML(stats, cpuHist, ramHist) {
    const safeData = JSON.stringify({ stats, cpuHist, ramHist }).replace(/</g, '\\u003c')
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#09051b">
<title>KOTA ITSUKI — CYBER CITY MONITOR</title>
<style>
:root{--bg:#09051b;--panel:#160d32;--panel2:#211044;--line:#583b85;--white:#f7edff;--muted:#a995c9;--pink:#ff4fc8;--purple:#a66bff;--cyan:#43eaff;--lime:#c8ff65;--red:#ff557b;--gold:#ffd782}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--bg);scroll-behavior:smooth}
body{min-height:100vh;padding:13px;color:var(--white);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:radial-gradient(ellipse at 50% -5%,#49216c 0,transparent 43%),radial-gradient(ellipse at 100% 45%,rgba(255,40,190,.13),transparent 35%),linear-gradient(160deg,#09051b,#100827 55%,#09051b);overflow-x:hidden}
body:before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.2;background-image:linear-gradient(rgba(154,117,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(154,117,255,.12) 1px,transparent 1px);background-size:27px 27px;mask-image:linear-gradient(to bottom,black,transparent 90%)}
body:after{content:"";position:fixed;inset:0;pointer-events:none;z-index:5;opacity:.12;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(255,255,255,.12) 4px,transparent 5px)}
.shell{position:relative;z-index:1;width:100%;max-width:560px;margin:auto}
.topline{display:flex;justify-content:space-between;align-items:center;padding:4px 2px 12px;border-bottom:1px solid #6d4c9c;color:var(--muted);font-size:9px;font-weight:1000;letter-spacing:2px}
.topline b{color:var(--cyan);text-shadow:0 0 12px var(--cyan)}
.brand{position:relative;margin-top:13px;padding:18px 17px 15px;border:1px solid #9e65ff;border-radius:17px;background:linear-gradient(115deg,rgba(47,19,82,.98),rgba(19,10,43,.96));box-shadow:0 0 22px rgba(168,107,255,.25),inset 0 0 28px rgba(255,79,200,.08);overflow:hidden}
.brand:before{content:"";position:absolute;inset:-70% -20%;background:linear-gradient(110deg,transparent 42%,rgba(255,255,255,.09) 49%,transparent 56%);transform:translateX(-65%);animation:shine 6s ease-in-out infinite}
.brand:after{content:"ITSUKI";position:absolute;right:-5px;bottom:-18px;font-size:62px;font-weight:1000;letter-spacing:-5px;color:rgba(255,255,255,.035);pointer-events:none}
@keyframes shine{0%,55%{transform:translateX(-65%)}85%,100%{transform:translateX(65%)}}
.brand-kicker{font-size:8px;color:var(--cyan);font-weight:1000;letter-spacing:2.5px}
.brand h1{font-size:clamp(27px,8vw,43px);line-height:1;letter-spacing:-1.8px;margin:9px 0 8px;font-weight:1000;text-shadow:0 0 18px rgba(255,79,200,.42)}
.brand h1 span{color:var(--pink)}
.brand-desc{font-size:10px;color:#c7b5e4;line-height:1.5;max-width:310px}
.brand-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;padding-top:11px;border-top:1px solid rgba(174,126,255,.3);font-size:8px;color:var(--muted);font-weight:900;letter-spacing:1px}
.live{display:inline-flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid #57ffae;border-radius:30px;color:#82ffc2;background:rgba(32,255,151,.08);box-shadow:0 0 14px rgba(32,255,151,.12)}
.live i{width:7px;height:7px;border-radius:50%;background:#6dffae;box-shadow:0 0 10px #6dffae;animation:pulse 1.2s infinite}
@keyframes pulse{50%{opacity:.25;transform:scale(.65);box-shadow:0 0 2px #6dffae}}
.section-head{display:flex;justify-content:space-between;align-items:end;gap:8px;margin:22px 2px 9px}
.section-head h2{font-size:11px;letter-spacing:1.6px;font-weight:1000;text-transform:uppercase;color:#ffe0a0}
.section-head span{font-size:7px;color:var(--muted);font-weight:900;letter-spacing:1px;text-align:right}
.panel{border:1px solid #573d83;border-radius:17px;background:linear-gradient(145deg,rgba(34,17,66,.97),rgba(21,12,47,.98));box-shadow:0 8px 25px rgba(0,0,0,.2),inset 0 0 20px rgba(168,107,255,.045)}
.city-panel{padding:10px;overflow:hidden;position:relative}
.city-head{display:flex;justify-content:space-between;align-items:center;padding:4px 5px 10px}
.city-head strong{font-size:10px;letter-spacing:1.3px;color:#f8d5ff}
.city-head span{font-size:7px;color:var(--cyan);letter-spacing:1px}
.city-art{display:block;width:100%;height:auto;border-radius:12px;overflow:hidden;background:#170d3c}
.city-art .stars circle{animation:twinkle 2.5s ease-in-out infinite alternate}
.city-art .stars circle:nth-child(2n){animation-delay:.8s}
@keyframes twinkle{from{opacity:.18}to{opacity:1}}
.city-art .beam{animation:beam 3s ease-in-out infinite alternate;transform-origin:center}
@keyframes beam{from{opacity:.2}to{opacity:.9}}
.city-art .window{animation:windowBlink 2.3s steps(2) infinite}
.city-art .window:nth-child(3n){animation-delay:.7s}
@keyframes windowBlink{0%,100%{opacity:.35}50%{opacity:1}}
.city-art .fly{animation:flyby 8s linear infinite}
@keyframes flyby{0%{transform:translateX(-90px);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateX(570px);opacity:0}}
.city-art .pulse-ring{transform-origin:center;animation:ring 2.4s ease-out infinite}
@keyframes ring{0%{transform:scale(.6);opacity:.8}100%{transform:scale(1.8);opacity:0}}
.city-caption{display:flex;justify-content:space-between;gap:8px;padding:8px 4px 2px;color:#bba7dc;font-size:7px;font-weight:900;letter-spacing:.7px}
.city-caption b{color:var(--pink)}
.sky-panel{padding:14px}
.sky-row{margin:3px 0 18px}
.sky-row:last-child{margin-bottom:2px}
.sky-label{display:flex;justify-content:space-between;align-items:center;font-size:9px;color:#c7b4e4;margin-bottom:8px}
.sky-label b{color:#f8dcff;font-size:10px}
.skyline{height:62px;display:flex;align-items:end;gap:4px;padding:0 2px;border-bottom:1px solid #63478c;background:linear-gradient(0deg,rgba(255,79,200,.07),transparent)}
.tower{flex:1;min-width:3px;height:var(--h);position:relative;border:1px solid rgba(255,255,255,.2);border-bottom:0;background:linear-gradient(90deg,var(--c1),var(--c2));box-shadow:0 0 10px var(--glow);animation:towerGlow 2s ease-in-out infinite alternate}
.tower:before{content:"";position:absolute;inset:5px 2px;background:repeating-linear-gradient(0deg,transparent 0 5px,rgba(255,255,255,.7) 6px 8px);opacity:.6}
.tower:after{content:"";position:absolute;top:-5px;left:35%;width:30%;height:5px;background:var(--c2);box-shadow:0 0 9px var(--glow)}
@keyframes towerGlow{from{filter:brightness(.72)}to{filter:brightness(1.3)}}
.data-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.info{padding:12px;min-width:0;position:relative;overflow:hidden}
.info:after{content:"";position:absolute;right:0;top:0;width:3px;height:100%;background:var(--tone,var(--pink));box-shadow:0 0 10px var(--tone,var(--pink))}
.info-label{font-size:7px;color:var(--muted);font-weight:900;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px}
.info-value{font-size:11px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f4e9ff}
.info-sub{font-size:7px;color:#9d88bd;margin-top:4px}
.network-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.net-card{padding:13px}
.net-top{display:flex;justify-content:space-between;font-size:8px;color:var(--muted);font-weight:900;letter-spacing:1px}
.net-value{font-size:19px;font-weight:1000;margin:10px 0 2px;color:var(--cyan);text-shadow:0 0 12px rgba(67,234,255,.35)}
.net-card.upload .net-value{color:var(--pink);text-shadow:0 0 12px rgba(255,79,200,.35)}
.net-unit{font-size:7px;color:var(--muted)}
.net-wave{height:18px;display:flex;align-items:end;gap:3px;margin-top:10px}
.net-wave i{flex:1;height:var(--bar);background:var(--cyan);border-radius:2px 2px 0 0;box-shadow:0 0 7px var(--cyan);animation:wave .8s ease-in-out infinite alternate}
.upload .net-wave i{background:var(--pink);box-shadow:0 0 7px var(--pink)}
.net-wave i:nth-child(2n){animation-delay:.2s}.net-wave i:nth-child(3n){animation-delay:.4s}
@keyframes wave{to{height:20%}}
.chart-panel{padding:13px}
.chart-legend{display:flex;gap:14px;font-size:7px;font-weight:900;color:var(--muted);margin-bottom:10px}
.legend-dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;background:var(--pink);box-shadow:0 0 7px var(--pink)}
.legend-dot.cyan{background:var(--cyan);box-shadow:0 0 7px var(--cyan)}
.chart-wrap{height:115px;position:relative}
canvas{width:100%;height:100%;display:block}
.chart-foot{display:flex;justify-content:space-between;margin-top:9px;padding-top:9px;border-top:1px solid #493267;font-size:7px;color:var(--muted);font-weight:800}
.spec-list{display:grid;grid-template-columns:1fr 1fr;padding:2px 13px}
.spec{padding:10px 0;border-bottom:1px solid rgba(170,130,220,.15);min-width:0}
.spec small{display:block;color:var(--muted);font-size:7px;font-weight:900;letter-spacing:1px;margin-bottom:5px}
.spec strong{font-size:9px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#f0e4ff}
.status-strip{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:12px 13px;margin-top:9px}
.status-strip span{font-size:8px;color:var(--muted);font-weight:900;letter-spacing:.8px}
.status-strip b{color:#79ffb4;font-size:8px;letter-spacing:1px}
.footer{margin-top:17px;padding:12px 2px 5px;border-top:1px solid #65458e;display:flex;justify-content:space-between;gap:8px;font-size:7px;font-weight:900;letter-spacing:1px;color:var(--muted)}
.footer b{color:var(--pink)}
.loader{position:fixed;inset:0;z-index:20;background:#09051b;display:flex;align-items:center;justify-content:center;padding:20px;transition:opacity .65s ease,visibility .65s ease}
.loader.done{opacity:0;visibility:hidden;pointer-events:none}
.loader-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(154,117,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(154,117,255,.12) 1px,transparent 1px);background-size:25px 25px}
.loader-box{width:100%;max-width:390px;position:relative;border:1px solid #a66bff;border-radius:17px;padding:23px;background:linear-gradient(145deg,#211044,#100824);box-shadow:0 0 35px rgba(166,107,255,.25),0 0 0 5px rgba(166,107,255,.04)}
.loader-brand{font-size:9px;font-weight:1000;letter-spacing:3px;color:var(--cyan)}
.loader-title{font-size:27px;font-weight:1000;letter-spacing:-1px;margin:9px 0 5px;text-shadow:0 0 15px var(--pink)}
.loader-desc{font-size:8px;color:var(--muted);letter-spacing:1px}
.spinner-stage{height:130px;display:flex;align-items:center;justify-content:center;position:relative}
.ring{position:absolute;border-radius:50%;border:2px solid transparent}
.ring.one{width:82px;height:82px;border-top-color:var(--pink);border-right-color:var(--pink);animation:spin 1.1s linear infinite}
.ring.two{width:108px;height:108px;border-bottom-color:var(--cyan);border-left-color:var(--cyan);animation:spinBack 1.7s linear infinite}
.ring.three{width:60px;height:60px;border:1px dashed #e9d6ff;animation:spin 3s linear infinite}
.core{width:13px;height:13px;background:var(--lime);box-shadow:0 0 20px var(--lime);animation:corePulse .8s infinite alternate}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes spinBack{to{transform:rotate(-360deg)}}@keyframes corePulse{to{transform:scale(.4);opacity:.35}}
.loader-status{display:flex;justify-content:space-between;font-size:8px;font-weight:1000;letter-spacing:1px;margin:4px 0 8px}
.loader-status span:last-child{color:var(--lime)}
.progress{height:8px;border:1px solid #725a94;background:#080414;padding:1px;border-radius:8px;overflow:hidden}
.progress-fill{height:100%;width:0;background:linear-gradient(90deg,var(--purple),var(--pink),var(--cyan));box-shadow:0 0 12px var(--pink);transition:width .2s linear;border-radius:8px}
.loader-steps{margin-top:15px;display:grid;gap:8px}
.load-step{display:flex;justify-content:space-between;font-size:7px;font-weight:900;letter-spacing:1px;color:#685b7f}
.load-step.active{color:#fff}.load-step.ok{color:var(--lime)}
.dashboard{opacity:0;transform:translateY(12px);transition:opacity .8s ease,transform .8s ease}
.dashboard.ready{opacity:1;transform:none}
@media(max-width:360px){body{padding:9px}.info{padding:10px}.info-value{font-size:10px}.city-panel{padding:7px}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
</style>
</head>
<body>
<div class="loader" id="loader"><div class="loader-grid"></div><div class="loader-box">
 <div class="loader-brand">ITSUKI NETWORK // CORE SYSTEM</div><div class="loader-title">CITY BOOT SEQUENCE</div><div class="loader-desc">CONNECTING TO NEON INFRASTRUCTURE...</div>
 <div class="spinner-stage"><div class="ring one"></div><div class="ring two"></div><div class="ring three"></div><div class="core"></div></div>
 <div class="loader-status"><span id="load-status">INITIALIZING CITY GRID</span><span id="load-percent">00%</span></div>
 <div class="progress"><div class="progress-fill" id="progress-fill"></div></div>
 <div class="loader-steps">
  <div class="load-step active" id="step-1"><span>01 / CPU POWER GRID</span><b>SCANNING</b></div>
  <div class="load-step" id="step-2"><span>02 / MEMORY DISTRICT</span><b>WAITING</b></div>
  <div class="load-step" id="step-3"><span>03 / STORAGE & NETWORK</span><b>WAITING</b></div>
  <div class="load-step" id="step-4"><span>04 / CITY INTERFACE</span><b>WAITING</b></div>
 </div>
</div></div>

<main class="shell dashboard" id="dashboard">
 <div class="topline"><span><b>●</b> ITSUKI DIGITAL AUTHORITY</span><span>SECTOR / 001</span></div>
 <header class="brand">
  <div class="brand-kicker">NEO TOKYO DISTRICT // LIVE INFRASTRUCTURE</div>
  <h1>KOTA <span>ITSUKI</span> ★</h1>
  <div class="brand-desc">Cyberpunk city infrastructure monitor. Memantau denyut digital kota secara real-time.</div>
  <div class="brand-foot"><span>ITSUKI CYBER CITY // SYSTEM MONITOR</span><span class="live"><i></i> ON AIR</span></div>
 </header>

 <div class="section-head"><h2>01 / City Overview</h2><span>NEO TOKYO · NIGHT DISTRICT</span></div>
 <section class="panel city-panel">
  <div class="city-head"><strong>★ ITSUKI NEON SKYLINE</strong><span>LIVE CITY RENDER / 3D</span></div>
  <svg class="city-art" viewBox="0 0 520 340" role="img" aria-label="Animated cyberpunk isometric city">
   <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#170b3d"/><stop offset=".65" stop-color="#35145b"/><stop offset="1" stop-color="#8c286f"/></linearGradient>
    <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#6e3a9a"/><stop offset="1" stop-color="#24194e"/></linearGradient>
    <linearGradient id="towerA"><stop stop-color="#5e3a9a"/><stop offset="1" stop-color="#26194d"/></linearGradient>
    <linearGradient id="towerB"><stop stop-color="#ff66d2"/><stop offset="1" stop-color="#6331a1"/></linearGradient>
    <linearGradient id="towerC"><stop stop-color="#42eaff"/><stop offset="1" stop-color="#30418c"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
   </defs>
   <rect width="520" height="340" fill="url(#sky)"/>
   <g class="stars" fill="#fff"><circle cx="35" cy="34" r="1.5"/><circle cx="92" cy="72" r="1"/><circle cx="151" cy="27" r="1.4"/><circle cx="210" cy="58" r="1"/><circle cx="278" cy="24" r="1.5"/><circle cx="344" cy="61" r="1"/><circle cx="407" cy="31" r="1.6"/><circle cx="478" cy="77" r="1"/><circle cx="450" cy="130" r="1.2"/><circle cx="65" cy="137" r="1"/></g>
   <circle cx="423" cy="75" r="28" fill="#ff65d1" opacity=".12"/><circle cx="423" cy="75" r="18" fill="#ffc4f1" opacity=".3"/>
   <path d="M0 218 L260 125 520 218 260 327Z" fill="url(#ground)" stroke="#a65ce4" stroke-opacity=".55"/>
   <path d="M0 218 L260 327 260 340 0 230Z" fill="#29174f"/><path d="M520 218 L260 327 260 340 520 230Z" fill="#1b1744"/>
   <g opacity=".4" stroke="#d36aff" stroke-width="1"><path d="M260 125V327M0 218L520 218M65 243L326 145M130 271L390 170M195 298L455 196M390 272L130 171M455 245L195 146"/></g>
   <!-- skyline back -->
   <g>
    <path d="M55 183V108l20-12 20 12v86Z" fill="#382467" stroke="#b45bff"/><path d="M75 96V61l8-10 8 10v39Z" fill="#57308b"/><path d="M64 124h23M64 140h23M64 156h23" stroke="#ff69d5" stroke-width="3" class="window"/>
    <path d="M116 171V73l25-15 25 15v120Z" fill="url(#towerA)" stroke="#8e63d6"/><path d="M141 58V29l8-12 8 12v35Z" fill="#a35be0"/><path d="M126 91h30M126 112h30M126 133h30M126 154h30" stroke="#53eaff" stroke-width="4" class="window"/>
    <path d="M355 180V92l24-15 24 15v110Z" fill="#392369" stroke="#b15cff"/><path d="M379 77V42l8-11 8 11v45Z" fill="#7542b6"/><path d="M366 111h25M366 132h25M366 153h25" stroke="#ff6bd8" stroke-width="4" class="window"/>
    <path d="M428 191V116l22-13 22 13v95Z" fill="url(#towerC)" stroke="#54eaff"/><path d="M450 103V75l7-10 7 10v33Z" fill="#3ba5c5"/><path d="M438 135h24M438 154h24M438 173h24" stroke="#c6ff70" stroke-width="4" class="window"/>
   </g>
   <!-- central neon towers -->
   <g filter="url(#glow)">
    <path d="M205 179V71l18-13 18 13v122Z" fill="url(#towerB)" stroke="#ff9ae7"/><path d="M223 58V22l6-10 6 10v43Z" fill="#ff80d9"/><path d="M212 92h22M212 111h22M212 130h22M212 149h22" stroke="#ffe1fa" stroke-width="3" class="window"/>
    <path d="M260 160V90l18-11 18 11v91Z" fill="#6337a2" stroke="#b98aff"/><path d="M278 79V48l6-9 6 9v37Z" fill="#b56aff"/><path d="M267 111h22M267 129h22M267 147h22" stroke="#48eaff" stroke-width="3" class="window"/>
   </g>
   <!-- isometric buildings -->
   <g stroke="#b889ee" stroke-width="1">
    <path d="M91 228l47-25 47 24-48 27Z" fill="#ad68d0"/><path d="M91 228v28l46 25v-27Z" fill="#573579"/><path d="M137 255l48-28v28l-48 27Z" fill="#38265f"/>
    <path d="M173 207l55-30 55 28-56 31Z" fill="#6d4b9e"/><path d="M173 207v37l54 29v-37Z" fill="#39245f"/><path d="M227 236l56-31v37l-56 31Z" fill="#4c2c78"/>
    <path d="M291 221l42-23 42 22-43 24Z" fill="#bb65bd"/><path d="M291 221v29l41 23v-29Z" fill="#583174"/><path d="M332 244l43-24v29l-43 24Z" fill="#39235e"/>
    <path d="M365 247l38-21 38 20-39 22Z" fill="#5c5ac1"/><path d="M365 247v23l37 21v-23Z" fill="#342b70"/><path d="M402 268l39-22v23l-39 22Z" fill="#27245d"/>
    <path d="M215 273l35-19 35 18-36 20Z" fill="#e16dbd"/><path d="M215 273v17l34 19v-18Z" fill="#713c87"/><path d="M249 291l36-19v18l-36 19Z" fill="#42265f"/>
   </g>
   <!-- lit windows -->
   <g fill="#ffdd83" class="window"><path d="M102 237h5v5h-5zM116 245h5v5h-5zM143 265h5v5h-5zM184 216h6v5h-6zM201 225h6v5h-6zM239 247h6v5h-6zM303 231h5v5h-5zM324 242h5v5h-5zM378 256h5v5h-5zM412 274h5v5h-5z"/></g>
   <g fill="none" stroke="#54eaff" stroke-width="2" filter="url(#glow)"><path d="M40 260L110 297 170 264"/><path d="M350 298L420 258 490 285"/></g>
   <g class="beam" stroke="#ff65d5" stroke-width="2" opacity=".7"><path d="M225 22L177 195"/><path d="M456 65L403 221"/><path d="M84 49L117 191"/></g>
   <g class="fly" filter="url(#glow)"><path d="M-30 116l18-5 12 5-12 5Z" fill="#d9fbff"/><path d="M-14 116h18" stroke="#55eaff" stroke-width="2"/></g>
   <g transform="translate(27 25)"><rect width="112" height="27" rx="6" fill="#180b32" stroke="#ff64d2"/><text x="9" y="11" fill="#ff9ee4" font-size="7" font-weight="bold">CPU · POWER GRID</text><text id="city-cpu" x="9" y="21" fill="#fff" font-size="9" font-weight="bold">--%</text></g>
   <g transform="translate(379 25)"><rect width="112" height="27" rx="6" fill="#180b32" stroke="#50eaff"/><text x="9" y="11" fill="#62edff" font-size="7" font-weight="bold">RAM · MEMORY TOWER</text><text id="city-ram" x="9" y="21" fill="#fff" font-size="9" font-weight="bold">--%</text></g>
   <g transform="translate(194 305)"><rect width="132" height="24" rx="6" fill="#180b32" stroke="#c5ff70"/><text x="66" y="15" text-anchor="middle" fill="#d6ff8b" font-size="8" font-weight="bold">ITSUKI CENTRAL CITY</text></g>
   <circle class="pulse-ring" cx="260" cy="205" r="12" fill="none" stroke="#ff65d5" stroke-width="2"/>
  </svg>
  <div class="city-caption"><span>SECTOR 01 · NEON DISTRICT</span><span><b>●</b> CITY GRID ACTIVE</span></div>
 </section>

 <div class="section-head"><h2>02 / Skyline Telemetry</h2><span>RESOURCE UTILIZATION</span></div>
 <section class="panel sky-panel">
  <div class="sky-row"><div class="sky-label"><span>CPU · POWER GRID</span><b id="cpu-val">0%</b></div><div class="skyline" id="cpu-skyline"></div></div>
  <div class="sky-row"><div class="sky-label"><span>RAM · MEMORY TOWER</span><b id="ram-val">0%</b></div><div class="skyline" id="ram-skyline"></div></div>
  <div class="sky-row"><div class="sky-label"><span>DISK · STORAGE DISTRICT</span><b id="disk-val">0%</b></div><div class="skyline" id="disk-skyline"></div></div>
 </section>

 <div class="section-head"><h2>03 / Data Teknis</h2><span>HOST INFRASTRUCTURE</span></div>
 <section class="data-grid">
  <article class="panel info" style="--tone:var(--pink)"><div class="info-label">Bot Uptime</div><div class="info-value" id="bot-uptime">--</div><div class="info-sub">PROCESS RUNTIME</div></article>
  <article class="panel info" style="--tone:var(--purple)"><div class="info-label">Server Uptime</div><div class="info-value" id="server-uptime">--</div><div class="info-sub">HOST RUNTIME</div></article>
  <article class="panel info" style="--tone:var(--cyan)"><div class="info-label">Operating System</div><div class="info-value" id="platform">--</div><div class="info-sub" id="architecture">--</div></article>
  <article class="panel info" style="--tone:var(--lime)"><div class="info-label">Node Runtime</div><div class="info-value" id="node-ver">--</div><div class="info-sub">JAVASCRIPT ENGINE</div></article>
  <article class="panel info" style="--tone:var(--pink)"><div class="info-label">CPU Model</div><div class="info-value" id="cpu-model">--</div><div class="info-sub" id="cpu-cores">--</div></article>
  <article class="panel info" style="--tone:var(--cyan)"><div class="info-label">Memory Used</div><div class="info-value" id="ram-used">--</div><div class="info-sub" id="ram-free">--</div></article>
 </section>

 <div class="section-head"><h2>04 / Network Traffic</h2><span id="net-interface">INTERFACE: --</span></div>
 <section class="network-grid">
  <article class="panel net-card"><div class="net-top"><span>↓ DOWNLOAD</span><span>RX</span></div><div class="net-value" id="net-dl">--</div><div class="net-unit">LIVE TRANSFER RATE</div><div class="net-wave"><i style="--bar:45%"></i><i style="--bar:90%"></i><i style="--bar:60%"></i><i style="--bar:100%"></i><i style="--bar:35%"></i><i style="--bar:75%"></i><i style="--bar:55%"></i><i style="--bar:85%"></i></div></article>
  <article class="panel net-card upload"><div class="net-top"><span>↑ UPLOAD</span><span>TX</span></div><div class="net-value" id="net-ul">--</div><div class="net-unit">LIVE TRANSFER RATE</div><div class="net-wave"><i style="--bar:70%"></i><i style="--bar:35%"></i><i style="--bar:95%"></i><i style="--bar:55%"></i><i style="--bar:85%"></i><i style="--bar:45%"></i><i style="--bar:100%"></i><i style="--bar:60%"></i></div></article>
 </section>

 <div class="section-head"><h2>05 / System Activity</h2><span>LAST 24 SAMPLES</span></div>
 <section class="panel chart-panel"><div class="chart-legend"><span><i class="legend-dot"></i>CPU LOAD</span><span><i class="legend-dot cyan"></i>RAM LOAD</span></div><div class="chart-wrap"><canvas id="history-chart" width="700" height="230"></canvas></div><div class="chart-foot"><span>PAST TELEMETRY</span><span>LIVE SNAPSHOT →</span></div></section>

 <div class="section-head"><h2>06 / Storage District</h2><span>ROOT PARTITION</span></div>
 <section class="panel spec-list">
  <div class="spec"><small>DISK CAPACITY</small><strong id="disk-total">--</strong></div>
  <div class="spec"><small>DISK USED</small><strong id="disk-used">--</strong></div>
  <div class="spec"><small>DISK AVAILABLE</small><strong id="disk-free">--</strong></div>
  <div class="spec"><small>NETWORK RX TOTAL</small><strong id="rx-total">--</strong></div>
  <div class="spec"><small>NETWORK TX TOTAL</small><strong id="tx-total">--</strong></div>
  <div class="spec"><small>CPU THREADS</small><strong id="cpu-count">--</strong></div>
 </section>
 <section class="panel status-strip"><span>ITSUKI CENTRAL SYSTEM</span><b>● ALL SYSTEMS OPERATIONAL</b></section>
 <footer class="footer"><span>KOTA <b>ITSUKI</b> // CYBERPUNK V3.0</span><span id="timestamp">-- WIB</span></footer>
</main>

<script>
(function(){
'use strict';
const DATA = ${safeData};
const S = DATA.stats;
const $ = id => document.getElementById(id);
const num = n => Math.max(0,Math.min(100,Number(n)||0));
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function setText(id,value){const el=$(id);if(el)el.textContent=value==null?'N/A':String(value)}
function countUp(el,target,suffix){target=Number(target)||0;if(reduced){el.textContent=target.toFixed(1)+suffix;return}const duration=1100,start=performance.now();function frame(now){const p=Math.min(1,(now-start)/duration),e=1-Math.pow(1-p,3);el.textContent=(target*e).toFixed(1)+suffix;if(p<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)}
function makeSkyline(id,value,kind){const el=$(id);if(!el)return;el.innerHTML='';const count=kind==='disk'?17:24;for(let i=0;i<count;i++){const bar=document.createElement('i');bar.className='tower';const base=15+((i*17+Math.round(value*2))%70);bar.style.setProperty('--h',Math.max(10,base*(.35+num(value)/150))+'%');bar.style.setProperty('--c1',kind==='ram'?'#5b45b5':kind==='disk'?'#4b4caa':'#a33e9b');bar.style.setProperty('--c2',kind==='ram'?'#4ceaff':kind==='disk'?'#c6ff70':'#ff4fc8');bar.style.setProperty('--glow',kind==='ram'?'rgba(67,234,255,.5)':kind==='disk'?'rgba(198,255,112,.5)':'rgba(255,79,200,.5)');bar.style.animationDelay=(i*.07)+'s';el.appendChild(bar)}}
function drawChart(){const canvas=$('history-chart');if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),width=Math.max(300,Math.floor(rect.width*dpr)),height=Math.max(100,Math.floor(rect.height*dpr));canvas.width=width;canvas.height=height;const pad=12,w=width-pad*2,h=height-pad*2;ctx.clearRect(0,0,width,height);ctx.strokeStyle='rgba(210,180,255,.15)';ctx.lineWidth=1;for(let i=0;i<=4;i++){const y=pad+h*i/4;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(pad+w,y);ctx.stroke()}function plot(values,color,fill){const points=values.map((v,i)=>({x:pad+(values.length===1?w/2:i*w/(values.length-1)),y:pad+h-(num(v)/100)*h}));if(!points.length)return;const last=points[points.length-1];ctx.beginPath();ctx.moveTo(points[0].x,pad+h);ctx.lineTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],mx=(a.x+b.x)/2;ctx.quadraticCurveTo(a.x,a.y,mx,(a.y+b.y)/2)}ctx.lineTo(last.x,last.y);ctx.lineTo(last.x,pad+h);ctx.closePath();const g=ctx.createLinearGradient(0,pad,0,pad+h);g.addColorStop(0,fill);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fill();ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],mx=(a.x+b.x)/2;ctx.quadraticCurveTo(a.x,a.y,mx,(a.y+b.y)/2)}ctx.lineTo(last.x,last.y);ctx.strokeStyle=color;ctx.lineWidth=2.5*dpr;ctx.shadowColor=color;ctx.shadowBlur=8*dpr;ctx.stroke();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(last.x,last.y,3*dpr,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}plot(DATA.ramHist||[],'#43eaff','rgba(67,234,255,.2)');plot(DATA.cpuHist||[],'#ff4fc8','rgba(255,79,200,.22)')}
function populate(){
 setText('bot-uptime',S.uptimeBot);setText('server-uptime',S.serverUptime);setText('platform',S.platform);setText('architecture',S.architecture);setText('node-ver',S.nodeVersion);setText('cpu-model',S.cpuModel);setText('cpu-cores',S.cpuCores+' LOGICAL CORES');setText('ram-used',S.ramUsedStr);setText('ram-free',S.ramFreeStr+' FREE');setText('net-interface','IFACE: '+S.networkInterface);setText('net-dl',S.networkRxRateStr+'/s');setText('net-ul',S.networkTxRateStr+'/s');setText('disk-total',S.diskTotalStr);setText('disk-used',S.diskUsedStr);setText('disk-free',S.diskFreeStr);setText('rx-total',S.networkRxStr);setText('tx-total',S.networkTxStr);setText('cpu-count',S.cpuCores+' THREADS');setText('timestamp',S.timestamp);
 const values=[['cpu',S.cpuLoadNum],['ram',S.ramPercentNum],['disk',S.diskPercentNum]];
 for(const [key,value] of values){countUp($(key+'-val'),value,'%');makeSkyline(key+'-skyline',value,key)}
 setText('city-cpu',Number(S.cpuLoadNum).toFixed(1)+'%');setText('city-ram',Number(S.ramPercentNum).toFixed(1)+'%');drawChart()
}
function runBoot(){const steps=[{at:0,id:'step-1',status:'POWER GRID INITIALIZING'},{at:25,id:'step-2',status:'MEMORY DISTRICT ONLINE'},{at:50,id:'step-3',status:'SCANNING STORAGE & NETWORK'},{at:75,id:'step-4',status:'RENDERING NEON CITY'},{at:100,id:null,status:'CITY SYSTEM ONLINE'}];const start=performance.now(),duration=reduced?50:3200;function frame(now){const p=Math.min(100,(now-start)/duration*100);$('progress-fill').style.width=p+'%';$('load-percent').textContent=String(Math.floor(p)).padStart(2,'0')+'%';let current=steps[0];for(const step of steps)if(p>=step.at)current=step;$('load-status').textContent=current.status;steps.forEach((step,index)=>{const el=$(step.id);if(!el)return;const next=steps[index+1];const active=p>=step.at&&(!next||p<next.at);el.classList.toggle('active',active);el.classList.toggle('ok',!!next&&p>=next.at||p>=100);el.lastElementChild.textContent=!!next&&p>=next.at||p>=100?'COMPLETE':active?'SCANNING':'WAITING'});if(p<100){requestAnimationFrame(frame);return}populate();$('dashboard').classList.add('ready');setTimeout(()=>$('loader').classList.add('done'),reduced?0:350)}requestAnimationFrame(frame)}
runBoot();window.addEventListener('resize',()=>{if($('dashboard').classList.contains('ready'))drawChart()})
})();
</script>
</body>
</html>`
}

async function sendRichMessage(sock, m, html) {
    if (!sock || typeof sock.relayMessage !== 'function') {
        throw new Error('Socket tidak mendukung relayMessage().')
    }
    const responseId = randomUUID()
    await sock.relayMessage(m.chat, {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: { messageDisclaimerText: '', botResponseId: responseId }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [{ messageType: 2, messageText: 'KOTA ITSUKI — CYBER CITY MONITOR' }],
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify({
                            response_id: responseId,
                            sections: [{
                                view_model: {
                                    primitive: {
                                        __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                        payload: html,
                                        trusted_sources: []
                                    },
                                    __typename: 'GenAISingleLayoutViewModel'
                                }
                            }]
                        })).toString('base64')
                    },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: { botJid: '0@bot' },
                        forwardOrigin: 4
                    }
                }
            }
        }
    }, { messageId: responseId })
}

async function handler(m, { sock }) {
    startTracker()
    try {
        if (typeof m.react === 'function') await m.react('🌃')
        const messageTime = m.messageTimestamp ? Number(m.messageTimestamp) * 1000 : Date.now()
        const latency = Math.max(1, Date.now() - messageTime)
        const [cpuPercent] = await Promise.all([getCpuPercent(450)])
        const memory = getMemoryStats()
        const disk = getDiskStats()
        const network = getNetworkStats()
        const cpus = os.cpus() || []
        const firstCpu = cpus[0] || {}
        const timestamp = new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        }).format(new Date()) + ' WIB'

        const stats = {
            ping: latency,
            platform: os.type() + ' ' + os.release(),
            architecture: os.arch(),
            nodeVersion: process.version,
            uptimeBot: formatTime(process.uptime()),
            serverUptime: formatTime(os.uptime()),
            cpuModel: firstCpu.model || 'Unknown CPU',
            cpuCores: cpus.length,
            cpuLoadNum: round1(cpuPercent),
            ramPercentNum: round1(memory.percent),
            ramTotalStr: formatSize(memory.total),
            ramUsedStr: formatSize(memory.used),
            ramFreeStr: formatSize(memory.free),
            diskPercentNum: round1(disk.percent),
            diskTotalStr: disk.total ? formatSize(disk.total) : 'Unavailable',
            diskUsedStr: disk.total ? formatSize(disk.used) : 'Unavailable',
            diskFreeStr: disk.total ? formatSize(disk.free) : 'Unavailable',
            networkInterface: network.activeInterface,
            networkRxStr: formatSize(network.totalRx),
            networkTxStr: formatSize(network.totalTx),
            networkRxRateStr: formatSize(network.rxRate),
            networkTxRateStr: formatSize(network.txRate),
            timestamp
        }
        pushHistory(stats.cpuLoadNum, stats.ramPercentNum)
        await sendRichMessage(sock, m, generateHTML(stats, [...cpuHistory], [...ramHistory]))
        if (typeof m.react === 'function') await m.react('✅')
    } catch (error) {
        console.error('[pingui] KOTA ITSUKI dashboard error:', error)
        if (typeof m.react === 'function') {
            try { await m.react('❌') } catch {}
        }
        if (typeof m.reply === 'function') {
            await m.reply('❌ *Gagal memuat KOTA ITSUKI.*\nDetail: ' + String(error.message || error).slice(0, 250))
        }
    }
}

module.exports = { config: pluginConfig, handler }