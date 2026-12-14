/**
✧ Name    : totalfitur
✧ Category: main
✧ Info    : Observatorium Fitur — statistik bot dalam rich HTML (tata surya interaktif)
**/

'use strict'

const fs = require('fs')
const path = require('path')
const moment = require('moment-timezone')
const { getAllPlugins } = require('../../src/lib/plugins')
const { AIRich } = require('nakano')

const pluginConfig = {
    name: 'totalfitur',
    alias: ['totalfeature', 'totalcmd', 'countplugin', 'distribusi', 'ttf'],
    category: 'main',
    description: 'Lihat total fitur/command bot dengan chart premium, riwayat pertumbuhan, achievement, dan analisis project',
    usage: '.totalfitur [kategori|search <q>|grafik [7|30]|heatmap|baru [n]|terbesar [n]|dependency|complexity|achievement|riwayat|project|quality|dev|tema <nama>]',
    example: '.totalfitur ai',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true
}

/* =========================================================
 * KONSTANTA
 * ========================================================= */
// true = mode ringan (filter berat dimatikan, animasi auto-jeda). Ganti false kalau mau tampilan penuh default.
const LITE_DEFAULT = true
const TZ = 'Asia/Makassar'
const THEME_KEYS = ['malam', 'pagi', 'siang', 'sore', 'cyber', 'sakura', 'neon', 'galaxy', 'itsukinakano', 'ocean', 'fire', 'minimal']
const CATEGORY_ICONS = {
    main: '🏠', tools: '🔧', downloader: '📥', download: '📥',
    sticker: '🎨', ai: '🤖', media: '📷', game: '🎮',
    rpg: '⚔️', maker: '🖼️', fun: '🎭', group: '👥',
    owner: '👑', premium: '💎', info: '📊', search: '🔍',
    canvas: '🎨', anime: '🌸', nsfw: '🔞', utility: '🛠️',
    economy: '💰', other: '📦'
}
const DATA_DIR = path.resolve(__dirname, '../../src/data')
const HISTORY_FILE = path.join(DATA_DIR, 'totalfitur_history.json')
const USAGE_FILE = path.join(DATA_DIR, 'totalfitur_usage.json')
const BUILTIN = new Set(require('module').builtinModules)

/* =========================================================
 * HELPER UMUM
 * ========================================================= */
function todayKey() { return moment().tz(TZ).format('YYYY-MM-DD') }
function lastDays(n) {
    const out = []
    for (let i = n - 1; i >= 0; i--) out.push(moment().tz(TZ).subtract(i, 'days').format('YYYY-MM-DD'))
    return out
}
function getTimeThemeKey() {
    const h = moment().tz(TZ).hour()
    if (h >= 5 && h < 10) return 'pagi'
    if (h >= 10 && h < 15) return 'siang'
    if (h >= 15 && h < 18) return 'sore'
    return 'malam'
}
function formatBytes(b) {
    if (b < 1024) return `${b} B`
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
    if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`
    return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`
}
function formatUptime(sec) {
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), mnt = Math.floor((sec % 3600) / 60)
    const parts = []
    if (d) parts.push(`${d}h`)
    if (h) parts.push(`${h}j`)
    parts.push(`${mnt}m`)
    return parts.join(' ')
}
function getDB() {
    try { return require('../../src/lib/database').getDatabase() } catch { return null }
}
function readJson(file, fallback) {
    try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return fallback }
}
function writeJson(file, data) {
    try {
        fs.mkdirSync(path.dirname(file), { recursive: true })
        const tmp = `${file}.tmp`
        fs.writeFileSync(tmp, JSON.stringify(data))
        fs.renameSync(tmp, file)
    } catch (e) { console.error('[totalfitur] gagal simpan file:', e.message) }
}

/* =========================================================
 * RIWAYAT HARIAN (file sendiri, bukan db.data → aman dari fileMap)
 * ========================================================= */
function loadHistory() {
    let h = readJson(HISTORY_FILE, null)
    if (!h) {
        h = {}
        try {
            const old = getDB()?.data?.totalfiturHistory
            if (old && typeof old === 'object') h = { ...old }
        } catch {}
    }
    return h
}

function saveSnapshot(stats) {
    const h = loadHistory()
    h[todayKey()] = { plugin: stats.plugin, command: stats.command, alias: stats.alias, category: stats.category }
    const dates = Object.keys(h).sort()
    if (dates.length > 90) dates.slice(0, dates.length - 90).forEach(d => delete h[d])
    writeJson(HISTORY_FILE, h)
    return h
}

/* =========================================================
 * PENCATAT PEMAKAIAN COMMAND (untuk tab VIRAL + denyut planet)
 * ========================================================= */
const usageState = { data: null, dirty: false, timer: null, seen: new Map() }

function loadUsage() {
    if (!usageState.data) {
        const d = readJson(USAGE_FILE, {})
        usageState.data = { days: d.days || {}, cat: d.cat || {} }
    }
    return usageState.data
}

function flushUsage() {
    if (!usageState.dirty || !usageState.data) return
    usageState.dirty = false
    const keep = new Set(lastDays(30))
    for (const day of Object.keys(usageState.data.days)) if (!keep.has(day)) delete usageState.data.days[day]
    writeJson(USAGE_FILE, usageState.data)
}

function recordCommand(name, category, sender) {
    const d = loadUsage(), day = todayKey()
    if (!d.days[day]) d.days[day] = { c: {}, u: 0 }
    const e = d.days[day]
    e.c[name] = (e.c[name] || 0) + 1
    d.cat[name] = category || 'other'
    if (sender) {
        let set = usageState.seen.get(day)
        if (!set) { usageState.seen.clear(); set = new Set(); usageState.seen.set(day, set) }
        if (!set.has(sender)) { set.add(sender); e.u = (e.u || 0) + 1 }
    }
    usageState.dirty = true
    if (!usageState.timer) {
        usageState.timer = setTimeout(() => { usageState.timer = null; flushUsage() }, 30000)
        if (usageState.timer.unref) usageState.timer.unref()
    }
}

function buildViral(prefix) {
    const d = loadUsage(), days = lastDays(7), names = new Set()
    days.forEach(day => Object.keys(d.days[day]?.c || {}).forEach(n => names.add(n)))
    const list = [...names].map(n => ({
        c: prefix + n,
        cat: d.cat[n] || 'other',
        h: days.map(day => d.days[day]?.c?.[n] || 0)
    })).filter(x => x.h.reduce((a, b) => a + b, 0) > 0)
        .sort((a, b) => b.h.reduce((s, v) => s + v, 0) - a.h.reduce((s, v) => s + v, 0))
        .slice(0, 10)
    return { users: d.days[days[days.length - 1]]?.u || 0, list }
}

// Bungkus handler semua plugin supaya pemakaian tercatat otomatis (tanpa ubah handler.js).
// Wrapper memanggil global.__tfRecord, jadi aman waktu plugin ini di-hot-reload.
function patchPlugins() {
    let plugins = []
    try { plugins = getAllPlugins() } catch { return }
    for (const p of plugins) {
        try {
            if (!p || !p.config || typeof p.handler !== 'function' || p.handler.__tfWrapped) continue
            const orig = p.handler, name = p.config.name, cat = p.config.category || 'other'
            const wrapped = function (m, ...rest) {
                try { if (global.__tfRecord) global.__tfRecord(name, cat, m && m.sender) } catch {}
                return orig.call(this, m, ...rest)
            }
            wrapped.__tfWrapped = true
            p.handler = wrapped
        } catch {}
    }
}

function autoSnapshot() {
    try {
        const plugins = getAllPlugins().filter(p => p && p.config)
        if (plugins.length) saveSnapshot(computeCore(plugins).stats)
    } catch {}
}

if (global.__tfTimers) global.__tfTimers.forEach(t => clearTimeout(t))
global.__tfRecord = recordCommand
global.__tfFlush = flushUsage
if (!global.__tfExit) {
    global.__tfExit = true
    process.on('exit', () => { try { if (global.__tfFlush) global.__tfFlush() } catch {} })
}
global.__tfTimers = [
    setTimeout(() => { patchPlugins(); autoSnapshot() }, 20000),
    setInterval(patchPlugins, 5 * 60 * 1000),
    setInterval(autoSnapshot, 6 * 60 * 60 * 1000)
]
global.__tfTimers.forEach(t => { if (t.unref) t.unref() })

/* =========================================================
 * SCAN FILE PROJECT (cache 60 dtk)
 * ========================================================= */
function scorePluginComplexity(c) {
    const n = re => (c.match(re) || []).length
    return n(/\bif\s*\(/g) + n(/\bswitch\s*\(/g) * 1.5 + n(/\bfunction\b/g) * 1.2 + n(/\bclass\s+\w+/g) * 3 + n(/\brequire\(/g) * 0.5 + c.split('\n').length * 0.02
}

let scanCache = null
function scanProject() {
    if (scanCache && Date.now() - scanCache.t < 60000) return scanCache.v
    const root = path.resolve(__dirname, '../..'), pluginRoot = path.resolve(__dirname, '..')
    const files = []
    let folders = 0, loc = 0
    ;(function walk(dir) {
        let entries = []
        try { entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return }
        for (const e of entries) {
            if (e.name === 'node_modules' || e.name.startsWith('.')) continue
            const full = path.join(dir, e.name)
            if (e.isDirectory()) { folders++; walk(full); continue }
            if (!e.isFile() || !e.name.endsWith('.js')) continue
            let st, content
            try { st = fs.statSync(full); content = fs.readFileSync(full, 'utf8') } catch { continue }
            const lines = content.split('\n').length
            const deps = new Set()
            for (const mt of content.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) {
                let mod = mt[1]
                if (mod.startsWith('.') || mod.startsWith('/') || mod.startsWith('node:')) continue
                mod = mod.startsWith('@') ? mod.split('/').slice(0, 2).join('/') : mod.split('/')[0]
                if (!BUILTIN.has(mod)) deps.add(mod)
            }
            loc += lines
            files.push({
                full: path.resolve(full), name: path.basename(e.name, '.js'), kb: st.size / 1024, mtime: st.mtimeMs,
                inPlugins: full.startsWith(pluginRoot + path.sep), deps: [...deps], score: scorePluginComplexity(content)
            })
        }
    })(root)
    const v = { files, folders, loc }
    scanCache = { t: Date.now(), v }
    return v
}

/* =========================================================
 * HITUNG STATISTIK
 * ========================================================= */
function computeCore(allPlugins) {
    const categories = {}
    let enabled = 0
    for (const p of allPlugins) {
        const cat = p.config.category || 'other'
        if (!categories[cat]) categories[cat] = { total: 0, enabled: 0 }
        categories[cat].total++
        if (p.config.isEnabled !== false) { categories[cat].enabled++; enabled++ }
    }
    const total = allPlugins.length
    const callable = allPlugins.reduce((s, p) => s + 1 + (Array.isArray(p.config.alias) ? p.config.alias.length : 0), 0)
    return {
        categories, total, enabled, callable,
        stats: { plugin: total, command: callable, alias: callable - total, category: Object.keys(categories).length }
    }
}

function buildQuality(all) {
    const total = all.length || 1
    const aliasLen = p => (Array.isArray(p.config.alias) ? p.config.alias.length : 0)
    const enabled = all.filter(p => p.config.isEnabled !== false).length
    const warn = []
    const noCat = all.filter(p => !p.config.category).length
    const noDesc = all.filter(p => !p.config.description).length
    const noEx = all.filter(p => !p.config.example).length
    if (noCat) warn.push(`${noCat} plugin belum punya category`)
    if (noDesc) warn.push(`${noDesc} plugin belum punya description`)
    if (noEx) warn.push(`${noEx} plugin belum punya example`)
    return {
        active: Math.round(enabled / total * 100),
        disabled: Math.round((total - enabled) / total * 100),
        avgAlias: (all.reduce((s, p) => s + aliasLen(p), 0) / total).toFixed(1),
        noAlias: all.filter(p => aliasLen(p) === 0).length,
        owner: all.filter(p => p.config.isOwner).length,
        premium: all.filter(p => p.config.isPremium && !p.config.isOwner).length,
        warn
    }
}

function buildData(init, prefix) {
    const all = getAllPlugins().filter(p => p && p.config)
    const core = computeCore(all)
    const history = saveSnapshot(core.stats)
    const scan = scanProject()

    const categories = Object.entries(core.categories)
        .map(([name, v]) => ({ name, total: v.total, enabled: v.enabled, icon: CATEGORY_ICONS[name] || '📦' }))
        .sort((a, b) => b.total - a.total)

    const ownerOnly = all.filter(p => p.config.isOwner).length
    const premOnly = all.filter(p => p.config.isPremium && !p.config.isOwner).length

    // file plugin (terbaru / terbesar / dependency / kompleksitas)
    const pf = scan.files.filter(f => f.inPlugins)
    const byPath = new Map(scan.files.map(f => [f.full, f]))
    const byName = new Map(pf.map(f => [f.name, f]))
    const fmt = t => moment(t).tz(TZ).format('DD/MM/YYYY')
    const newest = [...pf].sort((a, b) => b.mtime - a.mtime).slice(0, 5).map(f => ({ n: f.name, d: fmt(f.mtime) }))
    const biggest = [...pf].sort((a, b) => b.kb - a.kb).slice(0, 3).map(f => ({ n: f.name, kb: +f.kb.toFixed(1) }))
    const depCount = {}
    pf.forEach(f => f.deps.forEach(d => { depCount[d] = (depCount[d] || 0) + 1 }))
    const deps = Object.entries(depCount).sort((a, b) => b[1] - a[1]).slice(0, 5)

    const byCat = {}
    all.forEach(p => {
        const f = (p.filePath && byPath.get(path.resolve(p.filePath))) || byName.get(p.config.name)
        if (!f) return
        const c = p.config.category || 'other'
        if (!byCat[c]) byCat[c] = { t: 0, n: 0 }
        byCat[c].t += f.score
        byCat[c].n++
    })
    const cxRows = Object.entries(byCat).map(([c, v]) => [c, v.t / v.n]).sort((a, b) => b[1] - a[1]).slice(0, 5)
    const cxMax = cxRows.length ? cxRows[0][1] || 1 : 1
    const cx = cxRows.map(([c, a]) => [c, Math.max(1, Math.round(a / cxMax * 5))])

    // sistem
    const db = getDB()
    const mem = process.memoryUsage()
    let dbSize = 'n/a', cpu = 'n/a'
    try {
        const dbPath = path.resolve(process.cwd(), 'database.json')
        if (fs.existsSync(dbPath)) dbSize = formatBytes(fs.statSync(dbPath).size)
    } catch {}
    try {
        const os = require('os')
        cpu = `${Math.min(100, (os.loadavg()[0] / (os.cpus().length || 1)) * 100).toFixed(0)}%`
    } catch {}
    const bySize = [...scan.files].sort((a, b) => b.kb - a.kb)
    const libSet = new Set()
    scan.files.forEach(f => f.deps.forEach(d => libSet.add(d)))
    const big = bySize[0], small = bySize[bySize.length - 1]

    // tema & tampilan awal
    const catNames = categories.map(c => c.name)
    return {
        theme: init.theme || getTimeThemeKey(),
        init: { tab: init.tab, cat: init.cat && catNames.includes(init.cat) ? init.cat : '', q: init.q || '' },
        lite: init.lite === undefined ? LITE_DEFAULT : init.lite,
        today: todayKey(),
        generated: `${moment().tz(TZ).format('DD/MM/YYYY HH:mm')} WITA`,
        totals: { plugin: core.total, command: core.callable, alias: core.callable - core.total, category: categories.length, enabled: core.enabled },
        access: { publik: core.total - ownerOnly - premOnly, premium: premOnly, owner: ownerOnly },
        categories,
        history: Object.keys(history).sort().slice(-30).map(d => ({ d, plugin: history[d].plugin, command: history[d].command })),
        viral: buildViral(prefix),
        newest, biggest, deps, cx,
        plugs: all.map(p => [String(p.config.name), p.config.category || 'other', (Array.isArray(p.config.alias) ? p.config.alias : []).join(' ').toLowerCase()])
            .sort((a, b) => a[0].localeCompare(b[0])),
        sys: {
            users: Object.keys(db?.data?.users || {}).length,
            groups: Object.keys(db?.data?.groups || {}).length,
            db: dbSize, uptime: formatUptime(process.uptime()),
            rss: formatBytes(mem.rss), heap: formatBytes(mem.heapUsed), cpu, node: process.version,
            loc: scan.loc.toLocaleString('id-ID'), folders: scan.folders, files: scan.files.length,
            big: big ? `${big.name}.js (${big.kb.toFixed(1)} KB)` : '-',
            small: small ? `${small.name}.js (${small.kb.toFixed(1)} KB)` : '-',
            libs: libSet.size, q: buildQuality(all)
        }
    }
}

/* =========================================================
 * TEMPLATE HTML (tata surya interaktif)
 * ========================================================= */
const TEMPLATE = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Itsuki - Observatorium Fitur</title>
<style>
:root{color-scheme:dark;--bg:#04020a;--card:#0d0718;--p:#ff2d9b;--p2:#ff6ec7;--s:#a020f0;--s2:#c96aff;--t:#ffe44d;--cy:#7df9f9;--gr:#3dffd0;--tx:#fff4fb;--mu:#c9a8e8;--dim:#7a5a9a;--bd:#2a0f45;font-family:ui-rounded,system-ui,sans-serif}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;color:var(--tx);background:radial-gradient(120% 60% at 50% 0,var(--card) 0,var(--bg) 60%)}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
.app{width:min(100%,460px);margin:0 auto;padding:16px 14px 26px}
.top{display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;gap:9px;align-items:center}
.logo{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,var(--p),var(--s));color:#1a0828;font-size:17px;box-shadow:0 0 20px #ff2d9b66}
.bn{font-size:12px;font-weight:800;letter-spacing:.08em}.bs{font-size:9px;color:var(--mu);margin-top:2px}
.badge{font-size:9px;padding:6px 10px;border:1px solid var(--bd);border-radius:99px;background:#ffffff08;color:var(--mu)}
.stage{position:relative;margin:12px 0 0}
.stage svg{width:100%;display:block;overflow:hidden;border-radius:24px;border:1px solid var(--bd);box-shadow:0 0 40px #a020f033}
.spin{animation:spin linear infinite;transform-origin:180px 180px}
@keyframes spin{to{transform:rotate(360deg)}}
.tw{animation:tw 3s ease-in-out infinite}
@keyframes tw{50%{opacity:.15}}
.planet{cursor:pointer;transition:r .2s}
.hint{text-align:center;font-size:9px;color:var(--dim);margin-top:-6px}
.detail{margin-top:10px;border:1px solid var(--bd);border-radius:18px;padding:14px;background:linear-gradient(160deg,#1c0b30,var(--card))}
.dh{display:flex;align-items:center;gap:10px}
.dico{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:20px;background:#ffffff0d;border:1px solid var(--bd)}
.dn{font-size:15px;font-weight:800;letter-spacing:.05em}.dm{font-size:10px;color:var(--mu);margin-top:3px}
.dnum{margin-left:auto;text-align:right;font-size:24px;font-weight:900;color:var(--t);text-shadow:0 0 16px #ffe44d66}
.dnum small{display:block;font-size:8px;color:var(--dim);font-weight:700;letter-spacing:.1em}
.meter{height:6px;border-radius:9px;background:#ffffff14;margin-top:12px;overflow:hidden}
.meter i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--s),var(--p),var(--t));transition:width .6s}
.chips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.chip{border:1px solid var(--bd);border-radius:14px;padding:10px 6px;text-align:center;background:#ffffff06}
.chip b{display:block;font-size:17px;color:var(--p2)}.chip span{font-size:8px;color:var(--dim);letter-spacing:.08em}
.tabs{display:flex;gap:6px;margin-top:14px;padding:4px;border:1px solid var(--bd);border-radius:14px;background:#ffffff06}
.tab{flex:1;padding:9px 0;border-radius:10px;font-size:9px;font-weight:800;color:var(--mu)}
.tab.on{background:linear-gradient(120deg,var(--p),var(--s));color:#1a0828}
.pane{display:none;margin-top:12px}.pane.on{display:block}
.box{border:1px solid var(--bd);border-radius:18px;background:var(--card);padding:14px;margin-bottom:10px}
.bt{font-size:10px;font-weight:800;letter-spacing:.12em;color:var(--p2);margin-bottom:10px}
.row{display:flex;align-items:center;gap:8px;padding:6px 0;cursor:pointer}
.rk{width:20px;height:20px;border-radius:7px;display:grid;place-items:center;font-size:9px;font-weight:900;background:#ffffff10;flex:none}
.r1{background:#ffd700;color:#231500}.r2{background:#c0c0c0;color:#1a1a1a}.r3{background:#cd7f32;color:#1a0d00}
.rn{width:78px;font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none}
.rb{flex:1;height:9px;border-radius:9px;background:#ffffff12;overflow:hidden}
.rb i{display:block;height:100%;border-radius:9px;width:0;transition:width .8s}
.rv{width:48px;text-align:right;font-size:9px;color:var(--mu);flex:none}
.legend{display:flex;gap:14px;font-size:9px;color:var(--mu);margin-bottom:6px}
.legend i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.cell{aspect-ratio:1;border-radius:7px;background:#ffffff0c;display:grid;place-items:center;font-size:8px;color:#ffffff88}
.ms{margin-bottom:12px}.mh{display:flex;justify-content:space-between;font-size:10px;font-weight:800;margin-bottom:6px}
.mh span{color:var(--t)}
.dots{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
.dot{font-size:8px;padding:4px 7px;border-radius:99px;border:1px solid var(--bd);color:var(--dim)}
.dot.ok{color:#1a0828;background:linear-gradient(120deg,var(--t),var(--p2));border:0;font-weight:800}
.acc{display:flex;height:12px;border-radius:9px;overflow:hidden;margin:4px 0 8px}
.acc i{display:block}
.foot{text-align:center;font-size:9px;color:var(--dim);line-height:1.7;padding-top:14px}.foot b{color:var(--p2)}
.tick{overflow:hidden;white-space:nowrap;margin:10px 0 0;border:1px solid var(--bd);border-radius:10px;background:#ffffff06;font-size:9px;color:var(--mu);padding:6px 0}
.tick div{display:inline-block;padding-left:100%;animation:tk 30s linear infinite}
@keyframes tk{to{transform:translateX(-100%)}}
.tick b{color:var(--t)}
.dp{width:64px;height:64px;flex:none;overflow:visible}
.fact{font-size:9.5px;color:var(--mu);line-height:1.6;margin-top:10px;padding-top:10px;border-top:1px dashed var(--bd)}
.fact b{color:var(--t)}
.tm{width:100%;accent-color:var(--p)}
.tmr{display:flex;justify-content:space-between;font-size:10px;margin-top:8px;color:var(--mu)}.tmr b{color:var(--t)}
.li{display:flex;justify-content:space-between;gap:8px;font-size:10px;padding:7px 0;border-bottom:1px dashed #ffffff14}.li:last-child{border:0}
.li code{color:var(--cy)}.li em{font-style:normal;color:var(--mu)}.li em.warn{color:#ffb347}
.vp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.sn{position:relative;border:1px solid var(--bd);border-radius:16px;padding:12px 4px 10px;text-align:center;background:radial-gradient(circle at 50% 30%,#ff2d9b33,transparent 70%),var(--card);overflow:hidden}
.sn svg{width:46px;height:46px;display:block;margin:0 auto 6px}
.sn b{display:block;font-size:11px;color:var(--tx);word-break:break-all}
.sn span{font-size:9px;color:var(--mu)}
.sn .tg{position:absolute;top:5px;right:5px;font-size:7.5px;padding:2px 5px;border-radius:99px;background:linear-gradient(120deg,#ff7a00,#ff2d9b);color:#fff;font-weight:800}
.vr{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed #ffffff14}.vr:last-child{border:0}
.vc{flex:1;min-width:0}.vc b{font-size:11px;display:block}.vc small{font-size:8.5px;color:var(--dim)}
.vt{font-size:9px;font-weight:800;width:56px;text-align:right;color:var(--mu)}
.vup{color:var(--gr)!important}.vdw{color:#f9527e!important}
.box,.detail,.chip{background:linear-gradient(160deg,color-mix(in srgb,var(--card) 90%,var(--p)),var(--card));box-shadow:0 8px 24px #0006,inset 0 1px 0 #ffffff14}
.bn{background:linear-gradient(90deg,var(--p2),var(--tx),var(--p2));background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sh 5s linear infinite}
@keyframes sh{to{background-position:200% 0}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.app>*{animation:rise .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*.07s)}
.pane{animation-delay:0s!important}
.badge{cursor:pointer}
.sb{position:absolute;right:10px;bottom:10px;display:flex;gap:6px}
.sb button{font-size:9px;font-weight:800;padding:6px 10px;border-radius:99px;border:1px solid #ffffff2a;background:#0009;backdrop-filter:blur(6px);color:#fff}
.pls{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}
.pls span{font-size:8.5px;padding:4px 8px;border-radius:99px;border:1px solid var(--bd);background:#ffffff08;color:var(--cy)}
.pls i{font-style:normal;color:var(--dim)}
.srch{margin-top:14px}
.srch input{width:100%;border:1px solid var(--bd);border-radius:14px;background:#ffffff08;color:var(--tx);padding:11px 14px;font:inherit;font-size:11px;outline:none}
.srch input:focus{border-color:var(--p);box-shadow:0 0 0 3px color-mix(in srgb,var(--p) 25%,transparent)}
#qr{margin-top:8px}
.qi{display:flex;justify-content:space-between;padding:8px 12px;border:1px solid var(--bd);border-radius:12px;margin-bottom:6px;font-size:10px;background:#ffffff06}
.qi[data-c]{cursor:pointer}.qi code{color:var(--cy)}.qi em{font-style:normal;color:var(--mu)}
.th{display:flex;flex-wrap:wrap;gap:6px}
.th button{font-size:9px;padding:6px 10px;border-radius:99px;border:1px solid var(--bd);background:#ffffff08;color:var(--mu);display:flex;gap:5px;align-items:center}
.th button.on{border-color:var(--p);color:var(--tx)}
.th i{width:8px;height:8px;border-radius:50%;display:block}
@media(prefers-reduced-motion:reduce){.app>*,.tick div,.tw,.bn{animation:none!important}}
.lite .bn,.lite .tw,.lite .app>*{animation:none!important}
.lite .sb button{backdrop-filter:none}
.lite .tick div{animation-duration:70s}
</style>
</head>
<body>
<main class="app">
  <header class="top">
    <div class="brand"><div class="logo">✦</div><div><div class="bn">ITSUKI</div><div class="bs">Observatorium Fitur</div></div></div>
    <div class="badge" id="badge"></div>
  </header>
  <div class="tick"><div id="tickTxt"></div></div>

  <div class="stage"><svg id="orrery" viewBox="0 0 360 360" aria-label="Tata surya kategori"></svg><div class="sb"><button id="bLite">⚡ RINGAN</button><button id="bPause" aria-label="Jeda animasi">⏸</button><button id="bTour">🔭 TUR</button></div></div>
  <div class="hint">tap planet · makin besar planet = makin banyak plugin<br>☄ komet = plugin terbaru · 🌙 bulan = plugin kategori · 🕳️ lubang hitam = plugin nonaktif<br>denyut cincin = pemakaian hari ini · kisi = lengkung ruang-waktu</div>

  <section class="detail">
    <div class="dh"><svg class="dp" id="dPortrait" viewBox="-1.15 -1.15 2.3 2.3"></svg><div><div class="dn" id="dName"></div><div class="dm" id="dMeta"></div></div><div class="dnum"><span id="dNum"></span><small>PLUGIN</small></div></div>
    <div class="meter"><i id="dBar" style="width:0"></i></div>
    <div class="fact" id="dFact"></div>
    <div class="pls" id="dPl"></div>
  </section>

  <div class="chips" id="chips"></div>

  <div class="srch"><input id="q" placeholder="🔍 cari plugin atau kategori…" autocomplete="off"><div id="qr"></div></div>

  <nav class="tabs">
    <button class="tab on" data-t="rank">RANK</button>
    <button class="tab" data-t="grow">TUMBUH</button>
    <button class="tab" data-t="medal">MEDALI</button>
    <button class="tab" data-t="log">LOG</button>
    <button class="tab" data-t="viral">VIRAL</button>
    <button class="tab" data-t="sys">SISTEM</button>
  </nav>

  <section class="pane on" id="p-rank"><div class="box"><div class="bt">SEMUA KATEGORI</div><div id="rankList"></div></div><div class="box"><div class="bt">AKSES</div><div class="acc" id="acc"></div><div class="legend" id="accLeg"></div></div></section>

  <section class="pane" id="p-grow">
    <div class="box" id="tmBox"><div class="bt">⏳ MESIN WAKTU</div><input type="range" class="tm" id="tm" min="0" max="27" value="27" aria-label="Geser hari"><div class="tmr"><span id="tmD"></span><span id="tmV"></span></div></div>
    <div class="box" id="lineBox"><div class="bt">GARIS PERTUMBUHAN</div><div class="legend"><span><i style="background:var(--p)"></i>Plugin</span><span><i style="background:var(--t)"></i>Command</span></div><svg id="line" viewBox="0 0 340 130" style="width:100%"></svg></div>
    <div class="box" id="heatBox"><div class="bt">JEJAK BINTANG · 28 HARI</div><div class="grid" id="heat"></div><div class="legend" style="margin-top:10px"><span>angka = plugin ditambah hari itu</span></div></div>
  </section>

  <section class="pane" id="p-medal"><div class="box" id="medals"></div></section>
  <section class="pane" id="p-sys"><div class="box"><div class="bt">🖥️ STATUS BOT</div><div id="sysBot"></div></div><div class="box"><div class="bt">✅ KUALITAS PLUGIN</div><div id="sysQ"></div></div><div class="box"><div class="bt">🧩 DEVELOPER INSIGHT</div><div id="sysDev"></div></div></section>
  <section class="pane" id="p-viral"><div class="box"><div class="bt">🔥 SUPERNOVA · TERPOPULER 7 HARI</div><div class="vp" id="vTop"></div><div id="vRock"></div></div><div class="box"><div class="bt">PERINGKAT PEMAKAIAN</div><div id="vList"></div></div></section>
  <section class="pane" id="p-log"><div class="box"><div class="bt">☄ KOMET · PLUGIN TERBARU</div><div id="lgNew"></div></div><div class="box"><div class="bt">🪨 PLUGIN TERBESAR</div><div id="lgBig"></div></div><div class="box"><div class="bt">📚 LIBRARY TERPOPULER</div><div id="lgDep"></div></div><div class="box"><div class="bt">🧠 KOMPLEKSITAS</div><div id="lgCx"></div></div></section>

  <div class="box" style="margin-top:12px"><div class="bt">🎨 TEMA</div><div class="th" id="th"></div></div>
  <footer class="foot"><b>ITSUKI</b><br><span id="gen"></span></footer>
</main>

<script>
(() => {
'use strict';
/* ===== DATA (nanti diganti data asli dari plugin) ===== */
const D = /*__TF_DATA__*/{};
let LITE = D.lite !== false;
const MS = {plugin:[50,100,150,200,250,300,400,500],command:[200,500,750,1000,1500],alias:[200,500,750,1000],category:[5,10,15,20]};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cats = D.categories.slice().sort((a,b) => b.total - a.total);
const sum = cats.reduce((a,c) => a + c.total, 0);
const max = cats[0].total;
const col = i => { const t = TH[curTheme], c = [t[4], t[6], t[8], t[5], t[7], t[9], t[10], '#fb923c', '#818cf8', '#facc15']; return c[i % c.length]; };
let sel = 0;


$('gen').textContent = 'Generated ' + D.generated;

/* ===== ORRERY: TATA SURYA ===== */
const USE = {}; D.viral.list.forEach(x => { USE[x.cat] = (USE[x.cat] || 0) + x.h[x.h.length - 1]; });
const PL = [
  {n:'Merkurius',R:4.5,o:38,g:'#b8aca0'},{n:'Venus',R:7,o:55,g:'#ffd28a'},{n:'Bumi',R:7.5,o:72,g:'#4aa8ff'},{n:'Mars',R:5.5,o:89,g:'#ff7a4a'},
  {n:'Jupiter',R:14,o:112,g:'#e0b98a'},{n:'Saturnus',R:11,o:134,g:'#e6cf94'},{n:'Uranus',R:8.5,o:152,g:'#8be6ee'},{n:'Neptunus',R:8,o:168,g:'#4a6bff'}
];
const RANKMAP = [4,5,6,7,2,1,3,0];
const FACT = [
  {y:'88 hari',f:'Planet tercepat mengitari matahari, tapi suhunya ekstrem.'},
  {y:'225 hari',f:'Planet terpanas (~465°C) dan berotasi mundur.'},
  {y:'365 hari',f:'Satu-satunya planet yang diketahui punya kehidupan. Pulau Sulawesi tampak di sini, dan titik kuning menandai Makassar.'},
  {y:'687 hari',f:'Punya gunung tertinggi tata surya: Olympus Mons (~22 km).'},
  {y:'12 tahun',f:'Planet terbesar. Bintik Merahnya badai yang sudah berusia ratusan tahun.'},
  {y:'29 tahun',f:'Cincinnya hampir seluruhnya es dan batu. Massa jenisnya lebih ringan dari air.'},
  {y:'84 tahun',f:'Berputar miring ~98°, jadi seperti planet yang menggelinding.'},
  {y:'165 tahun',f:'Angin terkencang tata surya, bisa lebih dari 2.000 km/jam.'}
];
const RK = []; RANKMAP.forEach((k, rank) => RK[k] = rank);

function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const DEFS = '<defs>'
+ '<filter id="fn" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="3" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 -.5"/></filter>'
+ '<filter id="fg" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".35 1.3" numOctaves="2" seed="8" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale=".22" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".025"/></filter>'
+ '<filter id="fc" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale=".22" xChannelSelector="R" yChannelSelector="G"/></filter>'
+ '<filter id="fcl" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".9 .7" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale=".35" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".03"/></filter>'
+ '<filter id="fcs" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="7" numOctaves="2" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale=".04" xChannelSelector="R" yChannelSelector="G"/></filter>'
+ '<filter id="fs"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .92 0 0 0 0 .55 0 0 0 2.6 -1"/></filter>'
+ '<filter id="fsd"><feTurbulence type="turbulence" baseFrequency=".09" numOctaves="2" seed="6"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .12 0 0 0 0 0 0 0 0 2.2 -.75"/></filter>'
+ '<filter id="fcr" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>'
+ '<radialGradient id="ld"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#b83a00" stop-opacity=".35"/><stop offset="1" stop-color="#7a1d00" stop-opacity=".8"/></radialGradient>'
+ '<filter id="fnb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>'
+ '<linearGradient id="mw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#d8c7ff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
+ '<radialGradient id="nbv"><stop offset="0" stop-color="#6a2cff" stop-opacity=".5"/><stop offset="1" stop-color="#6a2cff" stop-opacity="0"/></radialGradient>'
+ '<radialGradient id="nbp"><stop offset="0" stop-color="#ff2d9b" stop-opacity=".4"/><stop offset="1" stop-color="#ff2d9b" stop-opacity="0"/></radialGradient>'
+ '<radialGradient id="nbb"><stop offset="0" stop-color="#1f6bff" stop-opacity=".45"/><stop offset="1" stop-color="#1f6bff" stop-opacity="0"/></radialGradient>'
+ '<radialGradient id="bhg"><stop offset=".3" stop-color="#7b2ff7" stop-opacity="0"/><stop offset=".55" stop-color="#7b2ff7" stop-opacity=".3"/><stop offset="1" stop-color="#7b2ff7" stop-opacity="0"/></radialGradient>'
+ '<radialGradient id="sg"><stop offset="0" stop-color="#ffb21a" stop-opacity=".6"/><stop offset=".4" stop-color="#ff7a00" stop-opacity=".25"/><stop offset="1" stop-color="#ff4d00" stop-opacity="0"/></radialGradient>'
+ '<radialGradient id="sd"><stop offset="0" stop-color="#fff8c9"/><stop offset=".5" stop-color="#ffd23f"/><stop offset=".85" stop-color="#ff9a1f"/><stop offset="1" stop-color="#d9480f"/></radialGradient>'
+ '<radialGradient id="shd" cx=".12" cy=".5" r="1"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity=".92"/></radialGradient>'
+ '<linearGradient id="ct" x1="0" x2="1"><stop offset="0" stop-color="#bff6ff" stop-opacity=".95"/><stop offset="1" stop-color="#7df9f9" stop-opacity="0"/></linearGradient>'
+ '<clipPath id="sc"><circle cx="180" cy="180" r="22"/></clipPath>'
+ '</defs>';

function stars() {
  const r = rng(11), cs = ['#ffffff', '#ffffff', '#cfe3ff', '#fff1c9', '#ffd2a8', '#a8c4ff'];
  let s = '<rect width="360" height="360" fill="#02010a"/>';
  s += LITE ? '<g><ellipse cx="60" cy="80" rx="95" ry="48" fill="url(#nbv)" transform="rotate(-25 60 80)"/><ellipse cx="305" cy="285" rx="105" ry="46" fill="url(#nbp)" transform="rotate(-20 305 285)"/><ellipse cx="300" cy="55" rx="58" ry="36" fill="url(#nbb)"/></g>' : '<g filter="url(#fnb)" opacity=".55"><ellipse cx="60" cy="80" rx="70" ry="34" fill="#6a2cff" transform="rotate(-25 60 80)"/><ellipse cx="305" cy="285" rx="80" ry="32" fill="#ff2d9b" transform="rotate(-20 305 285)"/><ellipse cx="300" cy="55" rx="42" ry="24" fill="#1f6bff"/></g>';
  s += LITE ? '<g transform="rotate(-35 180 180)"><rect x="-80" y="120" width="520" height="120" fill="url(#mw)"/></g>' : '<g transform="rotate(-35 180 180)"><rect x="-80" y="120" width="520" height="120" fill="url(#mw)" filter="url(#fnb)"/></g>';
  const star = (x, y, rad) => {
    const c = cs[Math.floor(r() * cs.length)];
    let t = '<circle' + (LITE ? '' : ' class="tw"') + ' cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad.toFixed(2) + '" fill="' + c + '" style="animation-delay:-' + (r() * 4).toFixed(1) + 's;animation-duration:' + (2 + r() * 4).toFixed(1) + 's"/>';
    if (rad > 1.05) t += '<path d="M' + (x - 4.5).toFixed(1) + ' ' + y.toFixed(1) + 'H' + (x + 4.5).toFixed(1) + 'M' + x.toFixed(1) + ' ' + (y - 4.5).toFixed(1) + 'V' + (y + 4.5).toFixed(1) + '" stroke="' + c + '" stroke-width=".35" opacity=".6"/>';
    return t;
  };
  for (let i = 0; i < (LITE ? 60 : 130); i++) s += star(r() * 360, r() * 360, .25 + Math.pow(r(), 3) * 1.3);
  for (let i = 0; i < (LITE ? 40 : 110); i++) {
    const t = (r() - .5) * 520, n = (r() + r() + r() - 1.5) * 34, x = 180 + t * .82 + n * .57, y = 180 - t * .57 + n * .82;
    if (x > 0 && x < 360 && y > 0 && y < 360) s += star(x, y, .2 + r() * .5);
  }
  if (!LITE) s += '<g><animateTransform attributeName="transform" type="translate" values="330 20;40 120;40 120" keyTimes="0;.25;1" dur="9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.05;.25;1" dur="9s" repeatCount="indefinite"/><path d="M0 0L28 -11" stroke="#fff" stroke-width=".9" stroke-linecap="round"/></g>';
  return s;
}

function sun() {
  const wedge = (n, r0, len, w, col, op, ph) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const L = len * (.5 + .5 * Math.abs(Math.sin(i * 2.3 + ph)));
      o += '<path d="M' + (180 - w) + ' ' + (180 - r0) + 'L' + (180 + w) + ' ' + (180 - r0) + 'L180 ' + (180 - r0 - L).toFixed(1) + 'Z" fill="' + col + '" opacity="' + op + '" transform="rotate(' + (i * 360 / n).toFixed(1) + ' 180 180)"/>';
    }
    return o;
  };
  const spin = (d, rev) => '<animateTransform attributeName="transform" type="rotate" from="' + (rev ? '360' : '0') + ' 180 180" to="' + (rev ? '0' : '360') + ' 180 180" dur="' + d + 's" repeatCount="indefinite"/>';
  let o = '<circle cx="180" cy="180" r="62" fill="url(#sg)">' + (LITE ? '' : '<animate attributeName="r" values="58;66;58" dur="6s" repeatCount="indefinite"/>') + '</circle>';
  // korona: serabut plasma 2 lapis berlawanan arah
  o += LITE ? '<g>' + wedge(14, 18, 34, 4, '#ffd27a', .3, 0) + wedge(9, 18, 26, 3.2, '#ff9d3a', .38, 1.7) + '</g>' : '<g filter="url(#fcr)"><g>' + spin(140) + wedge(14, 18, 34, 4, '#ffd27a', .3, 0) + '</g><g>' + spin(100, true) + wedge(9, 18, 26, 3.2, '#ff9d3a', .38, 1.7) + '</g></g>';
  // cakram
  o += '<circle cx="180" cy="180" r="22" fill="url(#sd)"/><g clip-path="url(#sc)"><g>' + (LITE ? '' : spin(160))
    + (LITE ? '' : '<rect x="140" y="140" width="80" height="80" filter="url(#fs)"/><rect x="140" y="140" width="80" height="80" filter="url(#fsd)" opacity=".55"/>')
    + '<g><ellipse cx="168" cy="168" rx="4.2" ry="2.8" fill="#7a2a05" opacity=".7"/><ellipse cx="168" cy="168" rx="2" ry="1.3" fill="#2a0c00" opacity=".9"/>'
    + '<ellipse cx="193" cy="173" rx="3.2" ry="2.2" fill="#7a2a05" opacity=".7"/><ellipse cx="193" cy="173" rx="1.5" ry="1" fill="#2a0c00" opacity=".9"/>'
    + '<ellipse cx="186" cy="194" rx="2.6" ry="1.8" fill="#7a2a05" opacity=".65"/><ellipse cx="186" cy="194" rx="1.2" ry=".8" fill="#2a0c00" opacity=".9"/>'
    + '<ellipse cx="160" cy="184" rx="3" ry="1.2" fill="#fffbe0" opacity=".45"/><ellipse cx="199" cy="186" rx="2.6" ry="1" fill="#fffbe0" opacity=".4"/></g></g>'
    + '<circle cx="180" cy="180" r="22" fill="url(#ld)"/></g>'
    + '<circle cx="180" cy="180" r="22" fill="none" stroke="#ff5a2a" stroke-width="1.2" opacity=".8"' + (LITE ? '' : ' style="filter:drop-shadow(0 0 3px #ff6a2a)"') + '/>'
    + '<path d="M172 168L173 172.5L177.5 173.5L173 174.5L172 179L171 174.5L166.5 173.5L171 172.5Z" fill="#fff" opacity=".6"><animate attributeName="opacity" values=".25;.8;.25" dur="3.2s" repeatCount="indefinite"/></path>'
    + '<text x="180" y="183" text-anchor="middle" font-size="11" font-weight="900" fill="#3b1300" stroke="#ffe9a0" stroke-width=".9" paint-order="stroke" id="sunCmd">' + D.totals.command + '</text>'
    + '<text x="180" y="191" text-anchor="middle" font-size="4.5" letter-spacing="1" fill="#3b1300" stroke="#ffe9a0" stroke-width=".6" paint-order="stroke" opacity=".9">COMMANDS</text>';
  return o;
}

function fabric() {
  const warp = (x, y) => { const dx = 180 - x, dy = 180 - y, r = Math.hypot(dx, dy) || 1, f = Math.min(r * .9, 34 * Math.exp(-r / 60)); return [x + dx / r * f, y + dy / r * f]; };
  let o = '<g fill="none" stroke="#8fa8ff" stroke-width=".5" opacity=".17">';
  for (let g = 0; g <= 360; g += (LITE ? 30 : 20)) {
    let a = '', b = '';
    for (let t = 0; t <= 360; t += (LITE ? 10 : 6)) { const u = warp(g, t), v = warp(t, g); a += (t ? 'L' : 'M') + u[0].toFixed(1) + ' ' + u[1].toFixed(1); b += (t ? 'L' : 'M') + v[0].toFixed(1) + ' ' + v[1].toFixed(1); }
    o += '<path d="' + a + '"/><path d="' + b + '"/>';
  }
  o += '</g><g fill="none" stroke="#9fb8ff">';
  (LITE ? [] : [0, 3, 6]).forEach(b => {
    o += '<circle cx="180" cy="180" r="24"><animate attributeName="r" values="24;178" dur="9s" begin="-' + b + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".45;0" dur="9s" begin="-' + b + 's" repeatCount="indefinite"/><animate attributeName="stroke-width" values="1.4;.2" dur="9s" begin="-' + b + 's" repeatCount="indefinite"/></circle>';
  });
  return o + '</g>';
}

function blackhole() {
  const n = D.totals.plugin - D.totals.enabled;
  const rings = [[28, 7, '#ff9d3a', 2.4, .55, '8 4', 1.6], [22, 5.5, '#ffe9a0', 1.6, .8, '5 3', 1.2], [17, 4.2, '#ffffff', 1, .9, '3 3', 1]];
  const flow = (sp) => LITE ? '' : '<animate attributeName="stroke-dashoffset" from="0" to="-' + sp + '" dur="1.6s" repeatCount="indefinite"/>';
  let o = '<g transform="translate(322 44)"><circle r="32" fill="url(#bhg)"/><g transform="rotate(-18)">';
  rings.forEach(r => { o += '<ellipse rx="' + r[0] + '" ry="' + r[1] + '" fill="none" stroke="' + r[2] + '" stroke-width="' + r[3] + '" opacity="' + r[4] + '" stroke-dasharray="' + r[5] + '">' + flow(r[5].split(' ').reduce((a, b) => a + +b, 0)) + '</ellipse>'; });
  o += '</g><circle r="9" fill="#000"/><circle r="9" fill="none" stroke="#ffd27a" stroke-width=".9" opacity=".85"' + (LITE ? '' : ' style="filter:drop-shadow(0 0 3px #ffb35a)"') + '/>'
    + '<path d="M-15 0A15 13 0 0 1 15 0M-15 0A15 13 0 0 0 15 0" fill="none" stroke="#ffb35a" stroke-width="1.2" opacity=".6" transform="rotate(-18)"/>'
    + '<g transform="rotate(-18)">';
  rings.forEach(r => { o += '<path d="M-' + r[0] + ' 0A' + r[0] + ' ' + r[1] + ' 0 0 0 ' + r[0] + ' 0" fill="none" stroke="' + r[2] + '" stroke-width="' + r[3] + '" opacity="' + r[4] + '" stroke-dasharray="' + r[5] + '">' + flow(r[5].split(' ').reduce((a, b) => a + +b, 0)) + '</path>'; });
  o += '</g>';
  (LITE ? [] : [0, 1.7, 3.3]).forEach(b => { o += '<circle r=".9" fill="#ffe9a0" style="filter:drop-shadow(0 0 2px #ffb35a)"><animateMotion dur="5s" begin="-' + b + 's" repeatCount="indefinite" path="M30 2A30 7 0 1 1 -30 2A24 6 0 1 1 22 2A16 4 0 1 1 -14 2A9 2.4 0 1 1 9 2"/></circle>'; });
  o += '</g><text x="322" y="73" text-anchor="middle" font-size="4.8" letter-spacing="1" fill="#c9a8ff" opacity=".9" stroke="#02010a" stroke-width="1.2" paint-order="stroke">LUBANG HITAM</text>'
    + '<text x="322" y="80" text-anchor="middle" font-size="6" font-weight="800" fill="#ffd27a" stroke="#02010a" stroke-width="1.2" paint-order="stroke">' + n + ' nonaktif</text>';
  return o;
}

function G(k, a, b, c) { return '<radialGradient id="g' + k + '" cx=".35" cy=".32" r=".9"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
function bandset(list) { return '<g filter="url(#fg)">' + list.map(b => '<rect x="-1.3" y="' + b[0] + '" width="2.6" height="' + b[1] + '" fill="' + b[2] + '" opacity="' + (b[3] || .85) + '"/>').join('') + '</g>'; }
function ringSet(rot, list) {
  const e = (f) => '<g transform="rotate(' + rot + ')">' + list.map(f).join('') + '</g>';
  return [
    e(l => '<ellipse rx="' + l[0] + '" ry="' + (l[0] * .28) + '" fill="none" stroke="' + l[2] + '" stroke-width="' + l[1] + '" opacity="' + l[3] + '"/>'),
    e(l => '<path d="M-' + l[0] + ' 0A' + l[0] + ' ' + (l[0] * .28) + ' 0 0 0 ' + l[0] + ' 0" fill="none" stroke="' + l[2] + '" stroke-width="' + l[1] + '" opacity="' + l[3] + '"/>')
  ];
}

function art(k, full) {
  const a = artFull(k);
  if (!LITE || full) return a;
  return a.replace(/<rect[^>]*filter="url\\(#fn\\)"[^>]*\\/>/g, '').replace(/ filter="url\\(#(?:fg|fc|fcl|fcs)\\)"/g, '');
}
function artFull(k) {
  const P = [
    {c: ['#d6ccc0', '#968b80', '#4a443e'], d: '<g fill="#5a534c" fill-opacity=".5" stroke="#e0d6ca" stroke-opacity=".45" stroke-width=".04"><circle cx="-.35" cy="-.25" r=".24"/><circle cx=".32" cy=".3" r=".3"/><circle cx=".15" cy="-.6" r=".14"/><circle cx="-.3" cy=".6" r=".15"/><circle cx=".62" cy="-.15" r=".1"/><circle cx="-.7" cy=".15" r=".1"/></g><rect x="-1" y="-1" width="2" height="2" filter="url(#fn)" opacity=".8"/>'},
    {c: ['#fff0c4', '#e8b76a', '#a8692a'], d: bandset([[-1, .3, '#fff3d1'], [-.65, .3, '#d99a4a', .7], [-.3, .3, '#f6d896'], [.05, .3, '#c47a30', .6], [.4, .3, '#ffe6a8'], [.75, .3, '#d9a05a', .7]]) + '<path d="M-.8 -.1Q-.3 -.45 .2 -.15T.9 .1" fill="none" stroke="#fff6dc" stroke-width=".12" opacity=".5" filter="url(#fg)"/>'},
    {c: ['#8fd0ff', '#1f6fd1', '#0a2a66'], d: '<g filter="url(#fcs)"><path fill="#2f8a3c" opacity=".6" d="M-0.760 -0.551L-0.855 -0.380L-0.912 -0.266L-0.988 -0.123L-1.083 0.095L-1.615 0.095L-1.615 -0.551Z"/><path fill="#3a9a45" stroke="#1f6b2d" stroke-width=".02" stroke-linejoin="round" d="M-0.228 -0.589L-0.038 -0.551L0.171 -0.532L0.342 -0.608L0.475 -0.665L0.589 -0.703L0.551 -0.608L0.437 -0.532L0.380 -0.466L0.209 -0.456L0.038 -0.447L-0.133 -0.456L-0.247 -0.447L-0.342 -0.380L-0.342 -0.209L-0.209 -0.190L-0.057 -0.190L0.114 -0.209L0.247 -0.190L0.266 -0.114L0.152 -0.038L0.000 -0.019L-0.095 0.038L-0.038 0.133L0.095 0.152L0.209 0.190L0.228 0.323L0.152 0.437L0.076 0.551L-0.019 0.532L-0.076 0.418L-0.152 0.342L-0.190 0.228L-0.285 0.190L-0.323 0.323L-0.314 0.494L-0.323 0.608L-0.294 0.703L-0.399 0.703L-0.475 0.665L-0.494 0.608L-0.456 0.399L-0.570 0.304L-0.589 0.152L-0.513 -0.095L-0.437 -0.247L-0.418 -0.361L-0.380 -0.475Z"/><ellipse cx="0.171" cy="0.627" rx=".035" ry=".09" fill="#3a9a45" stroke="#1f6b2d" stroke-width=".015"/><g fill="#7ad37a" opacity=".5"><ellipse cx="-0.152" cy="-0.019" rx=".07" ry=".04" transform="rotate(-25 -0.152 -0.019)"/><ellipse cx="-0.399" cy="0.171" rx=".07" ry=".04" transform="rotate(-25 -0.399 0.171)"/><ellipse cx="0.190" cy="-0.494" rx=".07" ry=".04" transform="rotate(-25 0.190 -0.494)"/><ellipse cx="-0.456" cy="0.266" rx=".07" ry=".04" transform="rotate(-25 -0.456 0.266)"/><ellipse cx="-0.399" cy="0.551" rx=".07" ry=".04" transform="rotate(-25 -0.399 0.551)"/><ellipse cx="-0.076" cy="-0.133" rx=".07" ry=".04" transform="rotate(-25 -0.076 -0.133)"/></g></g><circle cx="-0.494" cy="0.614" r=".06" fill="#ffe44d"/><circle cx="-0.494" cy="0.614" r=".06" fill="none" stroke="#ff4d8d" stroke-width=".025"><animate attributeName="r" values=".06;.24;.06" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="2.4s" repeatCount="indefinite"/></circle><ellipse cy="-1" rx=".6" ry=".28" fill="#fff" opacity=".9"/><ellipse cy="1" rx=".6" ry=".25" fill="#fff" opacity=".9"/><g filter="url(#fcl)" fill="#fff" opacity=".8"><path d="M-.8 -.25Q-.3 -.4 .1 -.2Q-.2 -.1 -.8 -.25Z"/><path d="M0 .35Q.5 .2 .85 .4Q.4 .55 0 .35Z"/><path d="M-.5 .6Q-.1 .5 .3 .7Q-.2 .8 -.5 .6Z"/></g>'},
    {c: ['#f0a070', '#c1440e', '#5c1d08'], d: '<g filter="url(#fc)" fill="#6e2a10" opacity=".5"><path d="M-.6 -.05Q-.3 -.3 0 -.1Q.2 .1 -.1 .3Q-.4 .4 -.6 -.05Z"/><path d="M.3 -.4Q.65 -.3 .6 0Q.4 .1 .25 -.15Z"/><path d="M-.2 .55Q.2 .45 .5 .6Q.1 .8 -.2 .55Z"/></g><ellipse cy="-1" rx=".42" ry=".24" fill="#fff" opacity=".85"/><path d="M-.5 .15Q0 .32 .5 .1" fill="none" stroke="#5a2008" stroke-width=".06" opacity=".55"/><rect x="-1" y="-1" width="2" height="2" filter="url(#fn)" opacity=".7"/>'},
    {c: ['#f6e6cc', '#c99b6a', '#6e4a2c'], d: bandset([[-1.1, .35, '#b98558'], [-.75, .22, '#efdcbf'], [-.55, .2, '#a8683a'], [-.35, .18, '#f4e8d2'], [-.2, .2, '#c58b57'], [0, .2, '#eadbc0'], [.15, .15, '#9c5b32'], [.3, .2, '#f1e2c8'], [.5, .2, '#b57a4c'], [.7, .2, '#e8d5b5'], [.9, .3, '#9b6a45']]) + '<ellipse cx=".35" cy=".32" rx=".24" ry=".13" fill="#c8472b" stroke="#f0c9a0" stroke-width=".035"/>'},
    {c: ['#fbeec2', '#d9bd7e', '#8a6d3b'], d: bandset([[-1, .25, '#f3dfa8', .6], [-.7, .2, '#b99556', .5], [-.45, .25, '#f0e0b4', .6], [-.15, .2, '#c9a665', .5], [.1, .3, '#f6e8c0', .6], [.45, .2, '#b08c50', .5], [.7, .3, '#e8d29a', .6]])},
    {c: ['#d6fbfb', '#7fd3dc', '#3a8a9a'], d: bandset([[-1, .4, '#e2fdfd', .6], [-.3, .3, '#6fc4d0', .5], [.3, .4, '#9be0e8', .5]])},
    {c: ['#8fb0ff', '#2f55d6', '#0f1f6b'], d: bandset([[-.7, .3, '#1c3aa8', .5], [-.1, .3, '#5b86ff', .45], [.45, .35, '#1a2f8f', .5]]) + '<ellipse cx="-.25" cy=".2" rx=".24" ry=".13" fill="#0a1550" opacity=".7"/><path d="M.1 -.3Q.5 -.38 .85 -.2" fill="none" stroke="#fff" stroke-width=".05" opacity=".6" stroke-linecap="round"/>'}
  ];
  const p = P[k];
  const rg = k === 5 ? ringSet(-18, [[1.5, .1, '#8c7550', .55], [1.75, .24, '#dcc48e', .92], [1.93, .05, '#05030a', .5], [2.1, .2, '#c8ae78', .82], [2.28, .04, '#a89060', .6]])
    : k === 6 ? ringSet(80, [[1.7, .04, '#bfe9ee', .55], [1.95, .05, '#9fd4da', .4]]) : ['', ''];
  return '<defs>' + G(k, p.c[0], p.c[1], p.c[2]) + '<clipPath id="c' + k + '"><circle r="1"/></clipPath></defs>' + rg[0]
    + '<circle r="1" fill="url(#g' + k + ')"/><g clip-path="url(#c' + k + ')">' + p.d + '</g><circle r="1" fill="none" stroke="' + p.c[0] + '" stroke-width=".05" opacity=".5"/>' + rg[1];
}

function drawOrrery() {
  const svg = $('orrery');
  const an = (a, b, d, bg) => '<animateTransform attributeName="transform" type="rotate" from="' + a + '" to="' + b + '" dur="' + d + 's" begin="' + bg + '" repeatCount="indefinite"/>';
  let h = DEFS + stars() + fabric() + blackhole() + sun();
  PL.forEach((p, k) => { if (cats[RK[k]]) h += '<circle class="or" data-i="' + RK[k] + '" cx="180" cy="180" r="' + p.o + '" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width=".6"/>'; });
  const br = rng(3);
  h += '<g><animateTransform attributeName="transform" type="rotate" from="0 180 180" to="360 180 180" dur="220s" repeatCount="indefinite"/>';
  for (let i = 0; i < (LITE ? 30 : 80); i++) { const a = br() * 6.283, rr = 97 + br() * 7; h += '<circle cx="' + (180 + rr * Math.cos(a)).toFixed(1) + '" cy="' + (180 + rr * Math.sin(a)).toFixed(1) + '" r="' + (.3 + br() * .7).toFixed(2) + '" fill="#9a8f84" opacity=".8"/>'; }
  h += '</g>';
  h += '<g transform="rotate(-30 180 180)"><g transform="translate(180 180) scale(1 .5) translate(-180 -180)"><ellipse cx="180" cy="180" rx="158" ry="158" fill="none" stroke="#7df9f9" stroke-opacity=".12" stroke-width=".6" stroke-dasharray="1 4"/><g>' + an('0 180 180', '360 180 180', 70, '-20s') + '<g transform="translate(338 180)"><path d="M0 0L34 -2.6L34 2.6Z" fill="url(#ct)"/><circle r="2.6" fill="#fff"' + (LITE ? '' : ' style="filter:drop-shadow(0 0 4px #7df9f9)"') + '/></g></g></g></g>';
  PL.forEach((p, k) => {
    const rk = RK[k], c = cats[rk]; if (!c) return;
    const dur = Math.round(Math.pow(p.o / 38, 1.5) * 13), bg = '-' + (k * 5.3).toFixed(1) + 's', R = p.R, big = (k === 5 || k === 6) ? 2.4 : 1.6;
    const pt = (a) => { const r = a * Math.PI / 180; return (180 + p.o * Math.cos(r)).toFixed(1) + ' ' + (180 + p.o * Math.sin(r)).toFixed(1); };
    const use = USE[c.name] || 0, mxu = Math.max(1, ...Object.values(USE)), T = (5 - 3 * use / mxu).toFixed(1);
    const pulse = use && (!LITE || rk < 3) ? '<circle r="' + R + '" fill="none" stroke="' + p.g + '" stroke-width=".8"><animate attributeName="r" values="' + R + ';' + (R * 2.6).toFixed(1) + '" dur="' + T + 's" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="' + T + 's" repeatCount="indefinite"/></circle>' : '';
    const mc = Math.min(LITE ? 1 : 3, D.plugs.filter(x => x[1] === c.name).length);
    let moons = '';
    for (let j = 0; j < mc; j++) {
      const mr = R * (k === 5 ? 2.5 : 1.6) + 4 + j * 3.4;
      moons += '<circle r="' + mr.toFixed(1) + '" fill="none" stroke="' + p.g + '" stroke-opacity=".14" stroke-width=".4" stroke-dasharray="1 2"/><g><animateTransform attributeName="transform" type="rotate" from="' + (j * 120) + '" to="' + (j * 120 + (j % 2 ? -360 : 360)) + '" dur="' + (6 + j * 4) + 's" repeatCount="indefinite"/><circle cx="' + mr.toFixed(1) + '" r="1.15" fill="#e9e4f7"' + (LITE ? '' : ' style="filter:drop-shadow(0 0 1.5px #fff)"') + '/><circle cx="' + (mr + .35).toFixed(1) + '" cy=".2" r="1.15" fill="#000" opacity=".28"/></g>';
    }
    const trail = [[-36, -24, .1], [-24, -12, .22], [-12, -1, .42]].map(t => '<path d="M' + pt(t[0]) + 'A' + p.o + ' ' + p.o + ' 0 0 1 ' + pt(t[1]) + '" fill="none" stroke="' + p.g + '" stroke-width="1" stroke-linecap="round" opacity="' + t[2] + '"/>').join('');
    h += '<g>' + an('0 180 180', '360 180 180', dur, bg) + trail + '<g transform="translate(' + (180 + p.o) + ' 180)"><line class="bm" data-i="' + rk + '" x1="' + (-p.o + 22) + '" y1="0" x2="-' + (R + 2) + '" y2="0" stroke="#ffe44d" stroke-width=".7" stroke-dasharray="3 3" style="opacity:0"/><g>' + an('0 0 0', '-360 0 0', dur, bg) + '<g class="planet" data-i="' + rk + '">'
      + '<circle class="hl" data-i="' + rk + '" r="' + (R * big + 4) + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9" stroke-dasharray="2 3" style="opacity:0"/>'
      + pulse + '<g' + (LITE ? '' : ' style="filter:drop-shadow(0 0 3px ' + p.g + ')"') + '><g transform="scale(' + R + ')">' + art(k) + '</g></g>' + moons
      + '<text y="' + (R * (k === 5 ? 1.1 : 1) + 8) + '" text-anchor="middle" font-size="5.5" fill="#fff" opacity=".85" stroke="#02010a" stroke-width="1.4" paint-order="stroke">' + esc(c.name) + '</text>'
      + '<circle r="' + (R * big + 4) + '" fill="transparent"/></g></g>'
      + '<circle r="' + R + '" fill="url(#shd)" style="pointer-events:none"/></g></g>';
  });
  svg.innerHTML = h;
  svg.querySelectorAll('.planet').forEach(p => p.addEventListener('click', () => { sel = +p.dataset.i; select(); }));
}

function select() {
  const c = cats[sel]; if (!c) return;
  const p = sel < 8 ? PL[RANKMAP[sel]] : null;
  $('dName').textContent = c.icon + ' ' + c.name.toUpperCase();
  $('dMeta').textContent = (p ? '🪐 ' + p.n + ' · ' : '') + c.enabled + ' aktif · ' + (c.total - c.enabled) + ' nonaktif · ' + (c.total / sum * 100).toFixed(1) + '%' + (USE[c.name] ? ' · ' + USE[c.name] + ' pakai hari ini' : '');
  countUp($('dNum'), c.total, 600);
  $('dBar').style.width = (c.total / max * 100) + '%';
  const k = RANKMAP[sel], ringed = k === 5 || k === 6;
  $('dPortrait').setAttribute('viewBox', ringed ? '-2.5 -2.5 5 5' : '-1.15 -1.15 2.3 2.3');
  $('dPortrait').innerHTML = p ? '<g style="filter:drop-shadow(0 0 .12px ' + p.g + ')">' + art(k, true) + '<circle r="1" fill="url(#shd)"/></g>' : '';
  $('dFact').innerHTML = p ? '<b>1 tahun = ' + FACT[k].y + '</b> di ' + p.n + '. ' + FACT[k].f : '';
  const shown = D.plugs.filter(x => x[1] === c.name).slice(0, 10), more = c.total - shown.length;
  $('dPl').innerHTML = shown.map((x, i) => '<span>' + (i < 3 ? '🌙 ' : '') + esc(x[0]) + '</span>').join('') + (more > 0 ? '<span><i>+' + more + ' lainnya</i></span>' : '');
  document.querySelectorAll('.bm').forEach(e => e.style.opacity = (+e.dataset.i === sel) ? .6 : 0);
  document.querySelectorAll('.hl').forEach(e => e.style.opacity = (+e.dataset.i === sel) ? 1 : 0);
  document.querySelectorAll('.or').forEach(e => { const on = +e.dataset.i === sel; e.setAttribute('stroke-opacity', on ? .5 : .08); e.setAttribute('stroke-width', on ? 1.1 : .6); });
}

/* ===== CHIPS ===== */
function drawChips() {
  const t = D.totals;
  const items = [['PLUGIN', t.plugin], ['AKTIF', t.enabled], ['KATEGORI', t.category], ['ALIAS', t.alias], ['RATA ALIAS', (t.alias / t.plugin).toFixed(1)], ['CALLABLE', t.command]];
  $('chips').innerHTML = items.map(i => '<div class="chip"><b>' + i[1] + '</b><span>' + i[0] + '</span></div>').join('');
}

/* ===== RANK ===== */
function drawRank() {
  $('rankList').innerHTML = cats.map((c, i) => {
    const rk = i < 3 ? ' r' + (i + 1) : '';
    return '<div class="row" data-i="' + i + '"><div class="rk' + rk + '">' + (i + 1) + '</div><div class="rn">' + esc(c.icon + ' ' + c.name) + '</div><div class="rb"><i data-w="' + (c.total / max * 100) + '" style="background:linear-gradient(90deg,' + col(i) + ',' + col(i) + '99)"></i></div><div class="rv">' + c.total + ' · ' + (c.total / sum * 100).toFixed(0) + '%</div></div>';
  }).join('');
  $('rankList').querySelectorAll('.row').forEach(r => r.addEventListener('click', () => { sel = +r.dataset.i; select(); window.scrollTo({top: 0, behavior: 'smooth'}); }));
  setTimeout(() => $('rankList').querySelectorAll('i[data-w]').forEach(b => b.style.width = b.dataset.w + '%'), 60);
  const a = D.access, tot = a.publik + a.premium + a.owner;
  const parts = [['Publik', a.publik, '#3dffd0'], ['Premium', a.premium, '#ffe44d'], ['Owner', a.owner, '#ff2d9b']];
  $('acc').innerHTML = parts.map(p => '<i style="width:' + (p[1] / tot * 100) + '%;background:' + p[2] + '"></i>').join('');
  $('accLeg').innerHTML = parts.map(p => '<span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:' + p[2] + '"></i>' + p[0] + ' ' + p[1] + '</span>').join('');
}

/* ===== TUMBUH ===== */
function series(key, w, h, pad) {
  const v = D.history.map(x => x[key]), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
  return v.map((n, i) => [pad + i * ((w - pad * 2) / (v.length - 1)), h - pad - ((n - mn) / (mx - mn || 1)) * (h - pad * 2)]);
}
function drawGrow() {
  const H = D.history, n = H.length, enough = n > 1;
  $('tmBox').style.display = enough ? '' : 'none';
  $('heatBox').style.display = enough ? '' : 'none';
  if (!enough) { $('lineBox').innerHTML = '<div class="bt">GARIS PERTUMBUHAN</div><div class="li"><em>Riwayat belum cukup. Data tumbuh dicatat otomatis tiap hari, cek lagi besok ya~</em></div>'; return; }
  $('tm').max = n - 1;
  if (!$('tm').dataset.i) { $('tm').value = n - 1; $('tm').dataset.i = '1'; }
  const W = 340, HH = 130, out = [];
  [['plugin', cv('--p')], ['command', cv('--t')]].forEach(s => {
    const pts = series(s[0], W, HH, 14), d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    out.push('<path d="' + d + ' L' + pts[pts.length - 1][0] + ' ' + (HH - 6) + ' L' + pts[0][0] + ' ' + (HH - 6) + 'Z" fill="' + s[1] + '" opacity=".08"/>');
    out.push('<path d="' + d + '" fill="none" stroke="' + s[1] + '" stroke-width="2" stroke-linecap="round" style="filter:drop-shadow(0 0 5px ' + s[1] + ')"/>');
    const l = pts[pts.length - 1];
    out.push('<circle cx="' + l[0] + '" cy="' + l[1] + '" r="3.5" fill="' + s[1] + '"/>');
  });
  const f = H[0], l = H[n - 1];
  out.push('<text x="14" y="126" fill="#7a5a9a" font-size="8">' + f.d.slice(5) + '</text><text x="326" y="126" text-anchor="end" fill="#7a5a9a" font-size="8">' + l.d.slice(5) + ' · ' + (l.plugin - f.plugin >= 0 ? '+' : '') + (l.plugin - f.plugin) + ' plugin</text>');
  $('line').innerHTML = out.join('');
  const map = {}; H.forEach((e, i) => { map[e.d] = {e: e, prev: H[i - 1]}; });
  const t0 = Date.parse(D.today + 'T00:00:00Z'), cells = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(t0 - i * 864e5).toISOString().slice(0, 10), r = map[d];
    if (!r) { cells.push('<div class="cell" data-d="' + d + '" style="opacity:.35" title="' + d + '">·</div>'); continue; }
    const dl = r.prev ? r.e.plugin - r.prev.plugin : 0, a = dl > 0 ? Math.min(1, .3 + dl * .22) : 0;
    const sh = dl > 2 ? 'box-shadow:0 0 10px color-mix(in srgb,var(--t) 60%,transparent);background:linear-gradient(145deg,var(--t),var(--p))' : (a ? 'background:color-mix(in srgb,var(--p) ' + Math.round(a * 100) + '%,transparent)' : '');
    cells.push('<div class="cell" data-d="' + d + '" style="' + sh + '" title="' + d + '">' + (dl > 0 ? '+' + dl : '·') + '</div>');
  }
  $('heat').innerHTML = cells.join('');
}

/* ===== MEDALI ===== */
function drawMedals() {
  const labels = {plugin: 'PLUGIN', command: 'COMMAND', alias: 'ALIAS', category: 'KATEGORI'};
  $('medals').innerHTML = '<div class="bt">MILESTONE</div>' + Object.keys(MS).map(k => {
    const v = D.totals[k], list = MS[k], nx = list.find(m => m > v);
    const pct = nx ? Math.round(v / nx * 100) : 100;
    return '<div class="ms"><div class="mh">' + labels[k] + '<span>' + (nx ? v + ' / ' + nx : 'MAX') + '</span></div><div class="meter"><i style="width:' + pct + '%"></i></div><div class="dots">' + list.map(m => '<span class="dot' + (v >= m ? ' ok' : '') + '">' + (v >= m ? '★ ' : '') + m + '</span>').join('') + '</div></div>';
  }).join('');
}

/* ===== TABS ===== */
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + b.dataset.t));
}));

const TH = {
  malam:['MALAM','🌙','#04020a','#0d0718','#ff2d9b','#ff6ec7','#a020f0','#c96aff','#ffe44d','#7df9f9','#3dffd0','#fff4fb','#c9a8e8','#7a5a9a','#2a0f45'],
  pagi:['PAGI','🌅','#1a0f2e','#241237','#ff8fab','#ffb3c6','#ffb997','#ffd4b8','#ffe66d','#a8dadc','#95d5b2','#fff4fb','#e0b8cc','#8a6a7a','#3a1f45'],
  siang:['SIANG','☀️','#061428','#0d1f3a','#4cc9f0','#7fdcf7','#4361ee','#7b8ff5','#ffd60a','#90e0ef','#57cc99','#eef9ff','#a8cfe0','#5a7a90','#0f2a4a'],
  sore:['SORE','🌇','#2e0f1a','#3a1522','#ff6b35','#ff9166','#f72585','#ff5ca8','#ffbe0b','#ffd6a5','#c9ada7','#fff1e6','#e0a8a0','#8a5a5a','#451f2a'],
  cyber:['CYBER','🖥️','#02040a','#050b18','#00fff2','#7dfff8','#ff00c8','#ff6ee0','#f5ff00','#00fff2','#39ff14','#eaffff','#8ad9d4','#4a6a68','#0a2a2a'],
  sakura:['SAKURA','🌸','#2a1420','#331a28','#ffb7c5','#ffd6df','#ff8fa3','#ffb3c1','#fff0f3','#f9dbbd','#c9ada7','#fff5f7','#e8b3c2','#8a5f6c','#4a1f30'],
  neon:['NEON','💡','#050014','#0c0322','#ff00ff','#ff7dff','#00ffea','#7dfff2','#faff00','#00ffea','#00ff85','#ffffff','#c9a8ff','#6a4a9a','#22084a'],
  galaxy:['GALAXY','🌌','#03010a','#0a0518','#7b2ff7','#a878ff','#f107a3','#ff6ec7','#ffd60a','#5390d9','#56cfe1','#f3e8ff','#b399d4','#5a4a7a','#1a0a3a'],
  itsukinakano:['ITSUKI NAKANO','⭐','#08020f','#100826','#ff5fa2','#ff9ecb','#8a2be2','#b47ef0','#ffe066','#7dd8ff','#7bf1a8','#fff4fb','#d4a8e8','#7a5a9a','#2a0f45'],
  ocean:['OCEAN','🌊','#020c14','#05141f','#00b4d8','#48cae4','#0077b6','#3a9fd6','#90e0ef','#ade8f4','#2dd4bf','#eafcff','#8fc4d8','#4a6a78','#0a2a3a'],
  fire:['FIRE','🔥','#140402','#220805','#ff4d00','#ff8a4d','#ff0044','#ff5c85','#ffc300','#ffb347','#c9ada7','#fff2e8','#e0a082','#8a5a4a','#3a1005'],
  minimal:['MINIMAL','◻️','#0f0f12','#17171b','#e8e8ea','#ffffff','#8a8a92','#b0b0b8','#f5c542','#8ac9d4','#7bc99a','#f2f2f4','#a0a0a8','#5a5a62','#26262c']
};
let curTheme = 'malam', ready = false;
const cv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function setTheme(k) {
  const t = TH[k]; if (!t) return; curTheme = k;
  const r = document.documentElement.style;
  ['--bg', '--card', '--p', '--p2', '--s', '--s2', '--t', '--cy', '--gr', '--tx', '--mu', '--dim', '--bd'].forEach((v, i) => r.setProperty(v, t[i + 2]));
  $('badge').textContent = t[1] + ' ' + t[0];
  document.querySelectorAll('#th button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  if (ready) { drawGrow(); setDay(+$('tm').value); drawRank(); }
}
function drawThemes() {
  $('th').innerHTML = Object.keys(TH).map(k => '<button data-k="' + k + '"><i style="background:' + TH[k][4] + '"></i>' + TH[k][1] + ' ' + TH[k][0] + '</button>').join('');
  $('th').querySelectorAll('button').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.k)));
  $('badge').addEventListener('click', () => { const ks = Object.keys(TH); setTheme(ks[(ks.indexOf(curTheme) + 1) % ks.length]); });
}
function countUp(el, to, dur) {
  const n = +to, isInt = Number.isInteger(n), t0 = performance.now();
  (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = isInt ? Math.round(n * e) : (n * e).toFixed(1); if (k < 1) requestAnimationFrame(f); })(t0);
}
let VR = null;
function nova(col, i) {
  return '<svg viewBox="-22 -22 44 44"><defs><radialGradient id="nv' + i + '"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="' + col + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></radialGradient></defs><circle r="20" fill="url(#nv' + i + ')"><animate attributeName="r" values="16;21;16" dur="' + (2 + i * .4) + 's" repeatCount="indefinite"/></circle><path d="M0 -20L2 -2L20 0L2 2L0 20L-2 2L-20 0L-2 -2Z" fill="#fff" opacity=".9"/><g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="' + (10 + i * 3) + 's" repeatCount="indefinite"/><path d="M0 -14L1.2 -1.2L14 0L1.2 1.2L0 14L-1.2 1.2L-14 0L-1.2 -1.2Z" fill="' + col + '" opacity=".8" transform="rotate(45)"/></g></svg>';
}
function spark(h, col) {
  const mn = Math.min.apply(null, h), mx = Math.max.apply(null, h);
  const pts = h.map((v, i) => [i * (56 / (h.length - 1)), 14 - ((v - mn) / (mx - mn || 1)) * 12]);
  const l = pts[pts.length - 1];
  return '<svg viewBox="0 0 56 16" width="56" height="16"><path d="' + pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + '" fill="none" stroke="' + col + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="2" fill="' + col + '"/></svg>';
}
function drawViral() {
  if (!D.viral.list.length) { VR = {L: [], rocket: null}; $('vTop').innerHTML = '<div class="li" style="grid-column:1/-1"><em>Belum ada data pemakaian. Pencatatan mulai sejak plugin ini aktif, cek lagi nanti ya~</em></div>'; $('vRock').innerHTML = ''; $('vList').innerHTML = ''; return; }
  const L = D.viral.list.map(x => ({c: x.c, cat: x.cat, h: x.h, n: x.h.reduce((a, b) => a + b, 0), today: x.h[x.h.length - 1], tr: (x.h[x.h.length - 1] - x.h[0]) / Math.max(x.h[0], 3)})).sort((a, b) => b.n - a.n);
  const rocket = L.slice().sort((a, b) => b.tr - a.tr)[0], tot = L.reduce((a, x) => a + x.n, 0);
  VR = {L, rocket};
  const gold = ['#ffd700', '#cfd8e3', '#e0955a'];
  $('vTop').innerHTML = L.slice(0, 3).map((x, i) => '<div class="sn">' + (x.tr >= .8 ? '<span class="tg">🔥 VIRAL</span>' : '') + nova(gold[i], i) + '<b>' + esc(x.c) + '</b><span>' + x.n.toLocaleString('id-ID') + ' pakai</span></div>').join('');
  $('vRock').innerHTML = '<div class="li"><span>🚀 MEROKET <code>' + esc(rocket.c) + '</code></span><em class="vup">+' + Math.round(rocket.tr * 100) + '% minggu ini</em></div>'
    + '<div class="li"><span>Total pemakaian 7 hari</span><em>' + tot.toLocaleString('id-ID') + '</em></div>'
    + '<div class="li"><span>User aktif hari ini</span><em>' + D.viral.users + '</em></div>';
  $('vList').innerHTML = L.map((x, i) => {
    const lab = x.tr >= .8 ? ['🔥 VIRAL', 'vup'] : x.tr >= .1 ? ['▲ ' + Math.round(x.tr * 100) + '%', 'vup'] : x.tr <= -.1 ? ['▼ ' + Math.round(-x.tr * 100) + '%', 'vdw'] : ['• stabil', ''];
    return '<div class="vr"><div class="rk' + (i < 3 ? ' r' + (i + 1) : '') + '">' + (i + 1) + '</div><div class="vc"><b>' + esc(x.c) + '</b><small>' + esc(x.cat) + ' · hari ini ' + x.today + '</small></div>' + spark(x.h, x.tr >= .1 ? '#3dffd0' : x.tr <= -.1 ? '#f9527e' : '#c9a8e8') + '<div class="vt ' + lab[1] + '">' + lab[0] + '</div></div>';
  }).join('');
}
function drawLog() {
  $('lgNew').innerHTML = D.newest.map((x, i) => '<div class="li"><span>' + (i ? '' : '☄ ') + '<code>' + esc(x.n) + '</code></span><em>' + x.d + '</em></div>').join('');
  $('lgBig').innerHTML = D.biggest.map((x, i) => '<div class="li"><span>' + (i + 1) + '. <code>' + esc(x.n) + '</code></span><em class="' + (x.kb > 60 ? 'warn' : '') + '">' + x.kb.toFixed(1) + ' KB' + (x.kb > 60 ? ' ⚠' : '') + '</em></div>').join('');
  $('lgDep').innerHTML = D.deps.map((x, i) => '<div class="li"><span>' + (i + 1) + '. <code>' + esc(x[0]) + '</code></span><em>' + x[1] + ' plugin</em></div>').join('');
  $('lgCx').innerHTML = D.cx.map(x => '<div class="li"><span>' + esc(x[0].toUpperCase()) + '</span><em>' + '★'.repeat(x[1]) + '☆'.repeat(5 - x[1]) + '</em></div>').join('');
}
function setDay(i) {
  const H = D.history, e = H[i]; if (!e) return;
  const pv = H[i - 1], dl = pv ? e.plugin - pv.plugin : 0;
  $('tmD').textContent = e.d;
  $('tmV').innerHTML = '<b>' + e.plugin + '</b> plugin · <b>' + e.command + '</b> cmd' + (dl ? ' (' + (dl > 0 ? '+' : '') + dl + ')' : '');
  $('sunCmd').textContent = e.command;
  document.querySelectorAll('#heat .cell').forEach(c => c.style.outline = c.dataset.d === e.d ? '2px solid #fff' : '');
}
function srow(a, b, c) { return '<div class="li"><span>' + a + '</span><em class="' + (c || '') + '">' + b + '</em></div>'; }
function drawSys() {
  const s = D.sys, q = s.q;
  $('sysBot').innerHTML = [['Plugin', D.totals.plugin], ['Callable', D.totals.command], ['Users', s.users], ['Groups', s.groups], ['Database', esc(s.db)], ['Runtime', esc(s.uptime)], ['Memory (RSS)', esc(s.rss)], ['Heap terpakai', esc(s.heap)], ['CPU (perkiraan)', esc(s.cpu)], ['Node.js', esc(s.node)]].map(r => srow(r[0], r[1])).join('');
  $('sysQ').innerHTML = [['Plugin aktif', q.active + '%'], ['Plugin nonaktif', q.disabled + '%'], ['Rata-rata alias', q.avgAlias], ['Tanpa alias', q.noAlias], ['Plugin owner', q.owner], ['Plugin premium', q.premium]].map(r => srow(r[0], r[1])).join('') + (q.warn.length ? q.warn.map(w => srow('⚠ ' + esc(w), '', 'warn')).join('') : srow('✨ Metadata semua plugin lengkap', ''));
  $('sysDev').innerHTML = [['Total baris kode', esc(s.loc)], ['Total folder', s.folders], ['Total file JS', s.files], ['File terbesar', esc(s.big)], ['File terkecil', esc(s.small)], ['Library unik', s.libs]].map(r => srow(r[0], r[1])).join('');
}
function ticker() {
  const h = D.history, l = h[h.length - 1], pv = h[h.length - 2], dl = pv ? l.plugin - pv.plugin : 0, t = D.totals.plugin;
  const rank = t < 100 ? 'Kadet Bintang' : t < 200 ? 'Astronom' : t < 300 ? 'Kapten Nebula' : t < 400 ? 'Laksamana Galaksi' : 'Penguasa Semesta';
  const it = ['PANGKAT <b>' + rank + '</b>', 'PLUGIN <b>' + t + '</b> (' + (dl >= 0 ? '+' : '') + dl + ' hari ini)', 'COMMAND <b>' + D.totals.command + '</b>', '☄ KOMET <b>' + esc((D.newest[0] || {n: '-'}).n) + '</b>', (VR.rocket && VR.rocket.tr > .2 ? '🔥 MEROKET <b>' + esc(VR.rocket.c) + '</b> +' + Math.round(VR.rocket.tr * 100) + '%' : '🔥 PEMAKAIAN <b>' + (VR.L.length ? esc(VR.L[0].c) : 'belum ada data') + '</b>'), 'TOP <b>' + esc(cats[0].name.toUpperCase()) + '</b> ' + cats[0].total + ' plugin', 'KATEGORI <b>' + D.totals.category + '</b>'];
  $('tickTxt').innerHTML = it.join(' &nbsp;✦&nbsp; ');
}
$('tm').addEventListener('input', e => setDay(+e.target.value));

drawThemes(); setTheme(D.theme || 'malam');
drawOrrery(); select(); drawChips(); drawRank(); drawGrow(); drawMedals(); drawLog(); drawViral(); drawSys(); setDay(D.history.length - 1); ticker();
document.querySelectorAll('.chip b').forEach(b => countUp(b, b.textContent, 1100));
[].forEach.call(document.querySelector('.app').children, (e, i) => e.style.setProperty('--i', i));

let paused = false, tour = null, idleT = null;
function setPaused(v) {
  paused = v; const sv = $('orrery');
  if (v) sv.pauseAnimations(); else sv.unpauseAnimations();
  $('bPause').textContent = v ? '▶' : '⏸';
  clearTimeout(idleT);
  if (!v && LITE) idleT = setTimeout(() => setPaused(true), 15000);
}
function applyLite() { document.body.classList.toggle('lite', LITE); $('bLite').textContent = LITE ? '⚡ RINGAN' : '✨ PENUH'; }
$('bPause').addEventListener('click', () => setPaused(!paused));
$('bLite').addEventListener('click', () => { LITE = !LITE; applyLite(); drawOrrery(); select(); setPaused(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
applyLite();
if (LITE) idleT = setTimeout(() => setPaused(true), 15000);
$('bTour').addEventListener('click', () => {
  if (tour) { clearInterval(tour); tour = null; $('bTour').textContent = '🔭 TUR'; return; }
  $('bTour').textContent = '■ STOP';
  const n = Math.min(8, cats.length), go = () => { sel = (sel + 1) % n; select(); };
  go(); tour = setInterval(go, 3200);
});
$('q').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase(), box = $('qr');
  if (!q) { box.innerHTML = ''; return; }
  const m = D.plugs.filter(x => x[0].toLowerCase().includes(q) || x[1].toLowerCase().includes(q) || (x[2] || '').includes(q)).slice(0, 8);
  box.innerHTML = m.length ? m.map(x => '<div class="qi" data-c="' + esc(x[1]) + '"><span><code>' + esc(x[0]) + '</code></span><em>' + esc(x[1]) + '</em></div>').join('') : '<div class="qi"><em>tidak ada hasil untuk “' + esc(q) + '”</em></div>';
  box.querySelectorAll('.qi[data-c]').forEach(r => r.addEventListener('click', () => { const i = cats.findIndex(c => c.name === r.dataset.c); if (i >= 0) { sel = i; select(); window.scrollTo({top: 0, behavior: 'smooth'}); } }));
});
ready = true;
if (D.init) {
  if (D.init.cat) { const i = cats.findIndex(c => c.name === D.init.cat); if (i >= 0) { sel = i; select(); } }
  if (D.init.tab) { const b = document.querySelector('.tab[data-t="' + D.init.tab + '"]'); if (b) b.click(); }
  if (D.init.q) { $('q').value = D.init.q; $('q').dispatchEvent(new Event('input')); }
}
})();
</script>
</body>
</html>
`

function createTotalFiturHTML(data) {
    const json = JSON.stringify(data).replace(/</g, '\\u003c')
    return TEMPLATE.replace('/*__TF_DATA__*/{}', () => json)
}

/* =========================================================
 * TEKS (help + cadangan kalau rich gagal)
 * ========================================================= */
function buildHelpCaption() {
    let c = `⭐ *ᴍᴇɴᴜ .ᴛᴏᴛᴀʟꜰɪᴛᴜʀ* 🌌\n\n`
    c += `╭┈┈✦「 🧭 *sᴜʙᴄᴏᴍᴍᴀɴᴅ* 」\n`
    c += `┃ • \`.totalfitur\` — observatorium fitur (tata surya)\n`
    c += `┃ • \`.totalfitur <kategori>\` — langsung pilih planet kategori\n`
    c += `┃ • \`.totalfitur search <kata>\` — cari plugin / alias\n`
    c += `┃ • \`.totalfitur riwayat\` / \`grafik\` / \`heatmap\` — tab TUMBUH\n`
    c += `┃ • \`.totalfitur achievement\` — tab MEDALI\n`
    c += `┃ • \`.totalfitur baru\` / \`terbesar\` / \`dependency\` / \`complexity\` — tab LOG\n`
    c += `┃ • \`.totalfitur viral\` — tab VIRAL (command terpopuler)\n`
    c += `┃ • \`.totalfitur project\` / \`quality\` / \`dev\` — tab SISTEM\n`
    c += `┃ • \`.totalfitur ringan\` / \`full\` — mode ringan (default) atau tampilan penuh\n`
    c += `┃ • \`.totalfitur tema <nama>\` — ${THEME_KEYS.join(', ')}\n`
    c += `╰┈┈✦`
    return c
}

function buildFallbackCaption(d) {
    let c = `⭐ *ᴅɪsᴛʀɪʙᴜsɪ ꜰɪᴛᴜʀ ʙᴏᴛ* 🌌\n\n`
    c += `╭┈┈✦「 📦 *ʀɪɴɢᴋᴀsᴀɴ* 」\n`
    c += `┃ ◦ Plugin    : *${d.totals.plugin}*\n`
    c += `┃ ◦ Aktif     : *${d.totals.enabled}*\n`
    c += `┃ ◦ Callable  : *${d.totals.command}*\n`
    c += `┃ ◦ Kategori  : *${d.totals.category}*\n`
    c += `╰┈┈✦\n\n╭┈┈✦「 📋 *ᴛᴏᴘ ᴋᴀᴛᴇɢᴏʀɪ* 」\n`
    d.categories.slice(0, 10).forEach(x => { c += `┃ ${x.icon} \`${x.name.toUpperCase()}\`: *${x.total}*\n` })
    c += `╰┈┈✦\n\n> Tampilan rich belum bisa dikirim, jadi いつき～なかの✨ kirim versi teks dulu ya~ 🌸`
    return c
}

/* =========================================================
 * HANDLER
 * ========================================================= */
async function handler(m, { sock, args }) {
    try {
        const raw = (args || []).join(' ').trim()
        const [sub, ...rest] = raw.split(/\s+/).filter(Boolean)
        const s = (sub || '').toLowerCase()
        const prefix = m.prefix || '.'

        if (s === 'help' || s === 'menu') {
            await m.reply(buildHelpCaption())
            return
        }

        // tentukan tampilan awal berdasarkan subcommand
        const init = { tab: 'rank' }
        const temaIdx = raw.toLowerCase().indexOf('tema ')
        if (s === 'tema' || s === 'theme' || temaIdx !== -1) {
            const name = temaIdx !== -1 ? raw.toLowerCase().slice(temaIdx + 5).trim().split(/\s+/)[0] : (rest[0] || '').toLowerCase()
            if (!THEME_KEYS.includes(name)) {
                await m.reply(`Tema tidak dikenal.\n\n> Pilihan: ${THEME_KEYS.join(', ')}\n> Contoh: \`${prefix}totalfitur tema galaxy\``)
                return
            }
            init.theme = name
        } else if (['riwayat', 'history', 'grafik', 'growth', 'chart', 'heatmap'].includes(s)) init.tab = 'grow'
        else if (['achievement', 'milestone'].includes(s)) init.tab = 'medal'
        else if (['baru', 'newest', 'terbaru', 'terbesar', 'biggest', 'dependency', 'dependencies', 'library', 'complexity', 'kompleksitas'].includes(s)) init.tab = 'log'
        else if (['viral', 'populer', 'trending'].includes(s)) init.tab = 'viral'
        else if (['full', 'penuh'].includes(s)) init.lite = false
        else if (['ringan', 'lite'].includes(s)) init.lite = true
        else if (['project', 'dashboard', 'quality', 'kualitas', 'dev', 'developer'].includes(s)) init.tab = 'sys'
        else if (s === 'search' || s === 'cari') {
            init.q = rest.join(' ').trim()
            if (!init.q) { await m.reply(`Gunakan format: \`${prefix}totalfitur search <kata kunci>\``); return }
        } else if (s) init.cat = s // nama kategori; kalau bukan kategori, jatuh ke pencarian
        const data0 = init

        await m.react('🕕')

        const data = buildData(data0, prefix)
        if (s && !['tema', 'theme'].includes(s) && init.cat && !data.init.cat) data.init.q = raw // bukan kategori → cari

        const html = createTotalFiturHTML(data)
        const htmlKB = Math.round(Buffer.byteLength(html) / 1024)
        if (htmlKB > 900) throw new Error(`HTML terlalu besar (${htmlKB} KB)`)

        try {
            const rich = new AIRich(sock)
                .setTitle('🌌 TOTAL FITUR')
                .setFooter('いつき～なかの✨ lagi ngitung bintang~')
            try {
                await rich.send(m.chat, { quoted: m, bypassDownload: false })
            } catch {
                rich.addText('Memuat...', { id: 'totalfitur_load' })
                await rich.send(m.chat, { quoted: m, bypassDownload: false })
            }
            rich.setFooter(`${data.totals.command} command • ${data.totals.plugin} plugin • ${data.totals.category} kategori`)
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
            console.log(`[totalfitur] html ${htmlKB} KB | plugin ${data.totals.plugin} | tab ${data.init.tab}`)
        } catch (richErr) {
            console.error('[totalfitur] rich gagal, kirim teks:', richErr)
            await m.reply(buildFallbackCaption(data))
        }

        await m.react('✅')
    } catch (error) {
        console.error('[totalfitur] Error:', error)
        await m.react('❌')
        await m.reply(`❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n> ${error?.message || 'Terjadi kesalahan'}\n\n_Gomen ne~ いつき～なかの✨ coba lagi sebentar lagi ya~ 🌸_`)
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    recordCommand
}
