const hsAsset = require('../../src/lib/assets')
const config  = require('../../config')
const path    = require('path')
const fs      = require('fs')
const { createCanvas } = require('@napi-rs/canvas')

// ─── Plugin Config ───────────────────────────────────────────────────────────────────────────
const pluginConfig = {
    name: 'tqto',
    alias: ['thanksto', 'credits', 'kredit'],
    category: 'main',
    description: 'Menampilkan daftar kontributor bot secara lengkap',
    usage: '.tqto',
    example: '.tqto',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

// ╭┈┈⬡ PENGATURAN TQTO ada di config.js (blok `tqto`, sejajar dengan `bot`, `saluran`, dll)
// ┃ tqto: {
// ┃     style: 'v3',          // v1 teks | v2 canvas | v3 HTML live (dipakai kalau .settqto belum diset)
// ┃     live: {
// ┃         photo: '',        // URL foto AlwaysLennz  (kosong = PP WhatsApp owner utama)
// ┃         video: '',        // URL mp4 4-6 detik (kosong = animasi bintang)
// ┃         photoHold: 3,     // lama foto diam sebelum fade ke video (detik)
// ┃         aura: true        // aura di border PP pas video tampil
// ┃     },
// ┃     owners: {
// ┃         main:   { name: 'AlwaysLennz ',    number: '', photo: '' },
// ┃         owner1: { name: 'Max', number: '', photo: '' },
// ┃         owner2: { name: 'Willz',  number: '', photo: '' }
// ┃     }
// ┃ }
// ╰┈┈⬡ Prioritas style: .settqto → config.tqto.style → config.bot.tqtoStyle

const W = 1200
const H = 1500
const COLORS = {
    bg:          '#0a0010',
    pink:        '#ff2d8f',
    pinkLight:   '#ff6bbd',
    purple:      '#c026d3',
    purpleLight: '#e879f9',
    cyan:        '#00f5ff',
    gold:        '#ffd700',
    white:       '#ffffff',
    whiteDim:    'rgba(255,255,255,0.85)',
    whiteFade:   'rgba(255,255,255,0.45)',
    rowEven:     'rgba(255,45,143,0.07)',
    rowOdd:      'rgba(0,245,255,0.04)',
}

// ─── Helpers ─────────────────────────────────────────────────
function glowText(ctx, text, x, y, color, blur = 18, passes = 3) {
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = blur
    for (let i = 0; i < passes; i++) ctx.fillText(text, x, y)
    ctx.restore()
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
}

function hexagon(ctx, cx, cy, r) {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6
        const px = cx + r * Math.cos(angle)
        const py = cy + r * Math.sin(angle)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath()
}

function diamond(ctx, cx, cy, r) {
    ctx.beginPath()
    ctx.moveTo(cx, cy - r)
    ctx.lineTo(cx + r, cy)
    ctx.lineTo(cx, cy + r)
    ctx.lineTo(cx - r, cy)
    ctx.closePath()
}

function star(ctx, cx, cy, rOuter, rInner, points = 4) {
    ctx.beginPath()
    const step = Math.PI / points
    for (let j = 0; j < points * 2; j++) {
        const angle = step * j - Math.PI / 2
        const rr = j % 2 === 0 ? rOuter : rInner
        const px = cx + rr * Math.cos(angle)
        const py = cy + rr * Math.sin(angle)
        j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath()
}

// ─── Vector role icons (no emoji) ────────────────────────────
function iconCrown(ctx, cx, cy, s, color) {
    ctx.save()
    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = 14
    ctx.beginPath()
    ctx.moveTo(cx - s, cy + s * 0.6)
    ctx.lineTo(cx - s, cy - s * 0.1)
    ctx.lineTo(cx - s * 0.55, cy + s * 0.3)
    ctx.lineTo(cx - s * 0.28, cy - s * 0.55)
    ctx.lineTo(cx, cy)
    ctx.lineTo(cx + s * 0.28, cy - s * 0.55)
    ctx.lineTo(cx + s * 0.55, cy + s * 0.3)
    ctx.lineTo(cx + s, cy - s * 0.1)
    ctx.lineTo(cx + s, cy + s * 0.6)
    ctx.closePath()
    ctx.fill()
    ctx.fillRect(cx - s, cy + s * 0.6, s * 2, s * 0.22)
    ctx.restore()
}

function iconShield(ctx, cx, cy, s, color) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = 12
    ctx.globalAlpha = 0.25
    ctx.beginPath()
    ctx.moveTo(cx, cy - s)
    ctx.lineTo(cx + s * 0.85, cy - s * 0.55)
    ctx.lineTo(cx + s * 0.85, cy + s * 0.25)
    ctx.quadraticCurveTo(cx + s * 0.85, cy + s, cx, cy + s * 1.15)
    ctx.quadraticCurveTo(cx - s * 0.85, cy + s, cx - s * 0.85, cy + s * 0.25)
    ctx.lineTo(cx - s * 0.85, cy - s * 0.55)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 0.9
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
}

function iconChip(ctx, cx, cy, s, color) {
    ctx.save()
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = 12
    roundRect(ctx, cx - s * 0.6, cy - s * 0.6, s * 1.2, s * 1.2, 4)
    ctx.globalAlpha = 0.25
    ctx.fill()
    ctx.globalAlpha = 0.9
    ctx.lineWidth = 2
    ctx.stroke()
    const legs = [-0.8, -0.3, 0.3, 0.8]
    ctx.lineWidth = 1.5
    for (const l of legs) {
        ctx.beginPath(); ctx.moveTo(cx + l * s * 0.6, cy - s * 0.6); ctx.lineTo(cx + l * s * 0.6, cy - s * 0.9); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx + l * s * 0.6, cy + s * 0.6); ctx.lineTo(cx + l * s * 0.6, cy + s * 0.9); ctx.stroke()
    }
    ctx.restore()
}

const ICONS = { crown: iconCrown, shield: iconShield, chip: iconChip }

// ─── Background layers ────────────────────────────────────────
function drawBackground(ctx) {
    const bgGrad = ctx.createRadialGradient(W / 2, H * 0.25, 0, W / 2, H * 0.5, W * 1.1)
    bgGrad.addColorStop(0, '#22004a')
    bgGrad.addColorStop(0.35, '#12002a')
    bgGrad.addColorStop(1, '#050008')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, W, H)

    // Aurora sweeps
    const auroras = [
        { y: H * 0.1, color: COLORS.pink },
        { y: H * 0.4, color: COLORS.cyan },
        { y: H * 0.7, color: COLORS.purple },
    ]
    for (const a of auroras) {
        ctx.save()
        ctx.globalAlpha = 0.10
        const g = ctx.createLinearGradient(0, a.y - 100, W, a.y + 100)
        g.addColorStop(0, 'rgba(0,0,0,0)')
        g.addColorStop(0.5, a.color)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, a.y - 60, W, 160)
        ctx.restore()
    }

    const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.8)
    vignette.addColorStop(0, 'rgba(0,0,0,0)')
    vignette.addColorStop(1, 'rgba(0,0,0,0.65)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, W, H)
}

function drawParticles(ctx) {
    const rand = (seed) => { const x = Math.sin(seed) * 10000; return x - Math.floor(x) }
    for (let i = 0; i < 60; i++) {
        const x = rand(i * 7.3) * W
        const y = rand(i * 3.7) * H
        const r = rand(i * 1.9) * 2.4 + 0.6
        const color = [COLORS.pink, COLORS.cyan, COLORS.gold, COLORS.purpleLight][Math.floor(rand(i * 5.1) * 4)]
        ctx.save()
        ctx.globalAlpha = rand(i * 4.1) * 0.5 + 0.25
        ctx.shadowColor = color
        ctx.shadowBlur = 8
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
    }
}

function drawGeometryAccents(ctx) {
    const hexConfigs = [
        { cx: 50, cy: 90, r: 30, color: COLORS.pink },
        { cx: W - 50, cy: 90, r: 30, color: COLORS.cyan },
        { cx: 40, cy: H - 60, r: 22, color: COLORS.purple },
        { cx: W - 40, cy: H - 60, r: 22, color: COLORS.gold },
    ]
    for (const h of hexConfigs) {
        ctx.save()
        ctx.globalAlpha = 0.18
        hexagon(ctx, h.cx, h.cy, h.r)
        ctx.strokeStyle = h.color
        ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.restore()
    }
    const diamondCfg = [
        { cx: W * 0.5, cy: 18, color: COLORS.gold },
        { cx: 18, cy: H * 0.5, color: COLORS.pink },
        { cx: W - 18, cy: H * 0.5, color: COLORS.cyan },
    ]
    for (const d of diamondCfg) {
        ctx.save()
        ctx.globalAlpha = 0.55
        diamond(ctx, d.cx, d.cy, 7)
        ctx.fillStyle = d.color
        ctx.shadowColor = d.color
        ctx.shadowBlur = 12
        ctx.fill()
        ctx.restore()
    }
}

// ─── Header ────────────────────────────────────────────────
function drawHeader(ctx, botName) {
    const centerX = W / 2
    ctx.save()
    ctx.globalAlpha = 0.5
    const lineGrad = ctx.createLinearGradient(80, 0, W - 80, 0)
    lineGrad.addColorStop(0, 'rgba(255,45,143,0)')
    lineGrad.addColorStop(0.2, COLORS.pink)
    lineGrad.addColorStop(0.5, COLORS.gold)
    lineGrad.addColorStop(0.8, COLORS.cyan)
    lineGrad.addColorStop(1, 'rgba(0,245,255,0)')
    ctx.strokeStyle = lineGrad
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(80, 78)
    ctx.lineTo(W - 80, 78)
    ctx.stroke()
    ctx.restore()

    ctx.save()
    ctx.font = 'bold 13px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = COLORS.cyan
    ctx.letterSpacing = '6px'
    glowText(ctx, '✦  O S H I  N O  K O   ×   H O S H I N O  A I  B O T  ✦', centerX, 38, COLORS.cyan, 10)
    ctx.restore()

    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = 'bold 54px sans-serif'
    glowText(ctx, botName.toUpperCase(), centerX, 78, COLORS.pink, 30, 4)
    ctx.fillStyle = COLORS.white
    ctx.fillText(botName.toUpperCase(), centerX, 78)
    ctx.restore()

    ctx.save()
    ctx.textAlign = 'center'
    ctx.font = 'bold 15px sans-serif'
    ctx.fillStyle = COLORS.pinkLight
    ctx.letterSpacing = '10px'
    glowText(ctx, 'A C K N O W L E D G E M E N T   &   C R E D I T S', centerX, 102, COLORS.pink, 8)
    ctx.restore()
}

// ─── Stats panel ─────────────────────────────────────────────
function drawStatsPanel(ctx, y, stats) {
    const panelX = 55, panelW = W - 110, panelH = 84
    ctx.save()
    roundRect(ctx, panelX, y, panelW, panelH, 14)
    ctx.fillStyle = 'rgba(10,0,20,0.65)'
    ctx.fill()
    roundRect(ctx, panelX, y, panelW, panelH, 14)
    ctx.strokeStyle = COLORS.cyan
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()

    const colW = panelW / stats.length
    stats.forEach((s, i) => {
        const cx = panelX + colW * i + colW / 2
        ctx.save()
        ctx.textAlign = 'center'
        ctx.font = 'bold 26px sans-serif'
        ctx.fillStyle = s.color
        ctx.shadowColor = s.color
        ctx.shadowBlur = 10
        ctx.fillText(String(s.value), cx, y + 34)
        ctx.font = '12px sans-serif'
        ctx.fillStyle = COLORS.whiteFade
        ctx.shadowBlur = 0
        ctx.letterSpacing = '2px'
        ctx.fillText(s.label.toUpperCase(), cx, y + 58)
        ctx.restore()
        if (i > 0) {
            ctx.save()
            ctx.strokeStyle = 'rgba(255,255,255,0.15)'
            ctx.beginPath()
            ctx.moveTo(panelX + colW * i, y + 14)
            ctx.lineTo(panelX + colW * i, y + panelH - 14)
            ctx.stroke()
            ctx.restore()
        }
    })
    return y + panelH
}

// ─── Featured creator card ────────────────────────────────────
function drawFeaturedCard(ctx, y, entry) {
    const cardX = 55, cardW = W - 110, cardH = 150
    ctx.save()
    roundRect(ctx, cardX, y, cardW, cardH, 18)
    const grad = ctx.createLinearGradient(cardX, y, cardX + cardW, y)
    grad.addColorStop(0, 'rgba(255,215,0,0.18)')
    grad.addColorStop(0.5, 'rgba(255,45,143,0.14)')
    grad.addColorStop(1, 'rgba(255,215,0,0.18)')
    ctx.fillStyle = grad
    ctx.fill()
    roundRect(ctx, cardX, y, cardW, cardH, 18)
    ctx.strokeStyle = COLORS.gold
    ctx.shadowColor = COLORS.gold
    ctx.shadowBlur = 26
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.8
    ctx.stroke()
    ctx.restore()

    // Avatar circle (silhouette icon, no photo available)
    const avX = cardX + 90, avY = y + cardH / 2, avR = 46
    ctx.save()
    ctx.beginPath()
    ctx.arc(avX, avY, avR, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,215,0,0.12)'
    ctx.fill()
    ctx.strokeStyle = COLORS.gold
    ctx.shadowColor = COLORS.gold
    ctx.shadowBlur = 20
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
    // silhouette
    ctx.save()
    ctx.fillStyle = COLORS.gold
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.arc(avX, avY - 12, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(avX, avY + 34, 30, Math.PI, 0)
    ctx.fill()
    ctx.restore()
    iconCrown(ctx, avX, avY - avR - 16, 16, COLORS.gold)

    ctx.save()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillStyle = COLORS.white
    ctx.shadowColor = COLORS.gold
    ctx.shadowBlur = 18
    ctx.fillText(entry.name, cardX + 160, y + 58)
    ctx.font = 'bold 15px sans-serif'
    ctx.fillStyle = COLORS.gold
    ctx.shadowBlur = 8
    ctx.letterSpacing = '3px'
    ctx.fillText(entry.role.toUpperCase(), cardX + 160, y + 90)
    ctx.font = '13px sans-serif'
    ctx.fillStyle = COLORS.whiteFade
    ctx.shadowBlur = 0
    ctx.letterSpacing = '0px'
    ctx.fillText('Founder & Version Creator', cardX + 160, y + 116)
    ctx.restore()

    return y + cardH
}

// ─── Section of role cards ────────────────────────────────────
function drawSection(ctx, y, section) {
    const marginX = 55
    const contentW = W - 110

    ctx.save()
    ctx.textAlign = 'left'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillStyle = section.color
    ctx.shadowColor = section.color
    ctx.shadowBlur = 10
    ctx.letterSpacing = '4px'
    ctx.fillText(`─ ${section.title.toUpperCase()}`, marginX, y)
    ctx.restore()

    let cursorY = y + 22
    const cardH = 68
    const gap = 12

    for (const entry of section.entries) {
        ctx.save()
        roundRect(ctx, marginX, cursorY, contentW, cardH, 12)
        ctx.fillStyle = 'rgba(255,255,255,0.04)'
        ctx.fill()
        roundRect(ctx, marginX, cursorY, contentW, cardH, 12)
        ctx.strokeStyle = section.color
        ctx.globalAlpha = 0.4
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.restore()

        // accent bar
        ctx.save()
        ctx.fillStyle = section.color
        ctx.globalAlpha = 0.8
        ctx.fillRect(marginX, cursorY + 8, 4, cardH - 16)
        ctx.restore()

        // icon
        const iconFn = ICONS[section.icon]
        if (iconFn) iconFn(ctx, marginX + 46, cursorY + cardH / 2, 16, section.color)

        // name + role
        ctx.save()
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'left'
        ctx.font = 'bold 19px sans-serif'
        ctx.fillStyle = COLORS.white
        ctx.shadowColor = section.color
        ctx.shadowBlur = 6
        ctx.fillText(entry.name, marginX + 84, cursorY + cardH / 2 - 12)
        ctx.font = '13px sans-serif'
        ctx.fillStyle = section.color
        ctx.shadowBlur = 4
        ctx.fillText(entry.role, marginX + 84, cursorY + cardH / 2 + 14)
        ctx.restore()

        cursorY += cardH + gap
    }

    return cursorY + 6
}

// ─── Footer ────────────────────────────────────────────────
function drawFooter(ctx, botName, version) {
    const fy = H - 34
    ctx.save()
    ctx.globalAlpha = 0.35
    const footGrad = ctx.createLinearGradient(80, 0, W - 80, 0)
    footGrad.addColorStop(0, 'rgba(0,245,255,0)')
    footGrad.addColorStop(0.3, COLORS.cyan)
    footGrad.addColorStop(0.7, COLORS.pink)
    footGrad.addColorStop(1, 'rgba(255,45,143,0)')
    ctx.strokeStyle = footGrad
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(80, fy - 16)
    ctx.lineTo(W - 80, fy - 16)
    ctx.stroke()
    ctx.restore()

    ctx.save()
    ctx.textBaseline = 'middle'
    ctx.font = '11px sans-serif'
    ctx.fillStyle = COLORS.whiteFade
    ctx.textAlign = 'left'
    ctx.globalAlpha = 0.7
    ctx.fillText(`✦ Inspired by Itsuki Nakano  ·  Quintessential Quintuplets`, 80, fy)

    ctx.fillStyle = COLORS.gold
    ctx.textAlign = 'center'
    ctx.globalAlpha = 0.6
    ctx.shadowColor = COLORS.gold
    ctx.shadowBlur = 8
    ctx.fillText('★', W / 2, fy)

    ctx.fillStyle = COLORS.whiteFade
    ctx.textAlign = 'right'
    ctx.globalAlpha = 0.7
    ctx.shadowBlur = 0
    ctx.fillText(`${botName}  ·  v${version}`, W - 80, fy)
    ctx.restore()
}

// ─── Main render ───────────────────────────────────────────
async function renderCreditsCanvas(botName, version, creditGroups) {
    const canvas = createCanvas(W, H)
    const ctx = canvas.getContext('2d')

    drawBackground(ctx)
    drawParticles(ctx)
    drawGeometryAccents(ctx)
    drawHeader(ctx, botName)

    const totalContributors = creditGroups.reduce((n, s) => n + s.entries.length, 0)
    let y = 130
    y = drawStatsPanel(ctx, y, [
        { label: 'Contributor', value: totalContributors, color: COLORS.pink },
        { label: 'Roles', value: creditGroups.length, color: COLORS.cyan },
        { label: 'Version', value: version, color: COLORS.gold },
    ]) + 22

    const featuredSection = creditGroups.find(s => s.featured)
    if (featuredSection) {
        y = drawFeaturedCard(ctx, y, featuredSection.entries[0]) + 30
    }

    for (const section of creditGroups) {
        if (section.featured) continue
        y = drawSection(ctx, y, section) + 18
    }

    drawFooter(ctx, botName, version)

    return canvas.toBuffer('image/jpeg', 92)
}

// ═══════════════════════════════════════════════════════════════
//  V3 — HTML LIVE (rich response, mekanisme sama dengan menu.js case 22)
// ═══════════════════════════════════════════════════════════════
const TQTO_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>TQTO — Itsuki Nakano Bot</title>
<style>
:root{--bg:#050008;--pink:#ff2d8f;--pinkL:#ff6bbd;--purple:#c026d3;--purpleL:#e879f9;--cyan:#00f5ff;--gold:#ffd700;--dim:rgba(255,255,255,.45);
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#050008}}
:root[data-theme="dark"]{--bg:#050008}
*{box-sizing:border-box;margin:0}
html,body{background:var(--bg);font-family:'Poppins',system-ui,sans-serif;color:#fff;overflow-x:hidden}
#wrap{width:100%;position:relative;overflow:hidden}
#stage{width:1200px;height:1500px;position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;
background:radial-gradient(ellipse 110% 70% at 50% 18%,#2a0058 0%,#12002a 40%,#050008 100%)}
.aur{position:absolute;left:0;width:1200px;height:200px;opacity:.13;filter:blur(30px)}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,.7) 100%);pointer-events:none}
.dot{position:absolute;border-radius:50%}
.hex{position:absolute;width:64px;height:64px;opacity:.25}
.content{position:absolute;inset:0;padding:34px 60px 0}
.tag{text-align:center;font-size:13px;font-weight:600;letter-spacing:6px;color:var(--cyan);text-shadow:0 0 12px var(--cyan)}
h1{text-align:center;font-weight:800;font-size:64px;letter-spacing:4px;margin-top:10px;text-shadow:0 0 14px var(--pink),0 0 40px var(--pink),0 0 70px rgba(255,45,143,.6)}
.sub{text-align:center;font-size:15px;font-weight:600;letter-spacing:10px;color:var(--pinkL);margin-top:6px;text-shadow:0 0 10px var(--pink)}
.line{height:2px;margin:18px 20px 0;background:linear-gradient(90deg,transparent,var(--pink),var(--gold),var(--cyan),transparent);opacity:.7;box-shadow:0 0 12px var(--pink)}
.stats{display:flex;margin-top:22px;height:84px;border-radius:16px;background:rgba(10,0,20,.65);border:1px solid rgba(0,245,255,.4)}
.stat{flex:1;text-align:center;padding-top:12px}
.stat+.stat{border-left:1px solid rgba(255,255,255,.15)}
.stat b{display:block;font-size:28px;font-weight:800;line-height:1.2}
.stat span{font-size:11px;letter-spacing:3px;color:var(--dim);text-transform:uppercase}
.feat{position:relative;margin-top:24px;height:200px;border-radius:22px;display:flex;align-items:center;padding:0 46px;gap:40px;
background:linear-gradient(90deg,rgba(255,215,0,.2),rgba(255,45,143,.15),rgba(255,215,0,.2));border:2px solid rgba(255,215,0,.8);box-shadow:0 0 34px rgba(255,215,0,.35),inset 0 0 40px rgba(255,215,0,.08)}
.eye{flex:none;width:128px;height:128px;border-radius:50%;border:2px solid var(--gold);box-shadow:0 0 28px var(--gold),inset 0 0 26px rgba(255,45,143,.5);
background:radial-gradient(circle,rgba(255,45,143,.55),rgba(192,38,211,.35) 55%,rgba(255,215,0,.15));display:grid;place-items:center;position:relative}
.eye svg{width:80px;height:80px;filter:drop-shadow(0 0 10px #fff)}
.crown{position:absolute;top:-30px;left:50%;transform:translateX(-50%);width:44px;filter:drop-shadow(0 0 10px var(--gold))}
.lbl{font-size:13px;font-weight:600;letter-spacing:5px;color:var(--gold)}
.feat h2{font-size:56px;font-weight:800;line-height:1.1;text-shadow:0 0 24px var(--gold)}
.feat p{font-size:16px;letter-spacing:3px;color:var(--gold);font-weight:600;margin-top:4px}
.feat small{display:block;margin-top:6px;font-size:13px;color:var(--dim)}
.row{display:flex;gap:18px;margin-top:22px}
.pc{flex:1;height:124px;border-radius:16px;padding:20px 22px 0 28px;position:relative;background:rgba(255,255,255,.045);border:1px solid var(--c);overflow:hidden}
.pc:before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:2px;background:var(--c);box-shadow:0 0 12px var(--c)}
.pc i{font-style:normal;font-size:11px;letter-spacing:4px;color:var(--c);font-weight:600;text-transform:uppercase}
.pc b{display:block;font-size:28px;font-weight:800;margin-top:6px;text-shadow:0 0 12px var(--c)}
.pc span{font-size:13px;color:var(--dim)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:22px}
.pn{border-radius:18px;padding:22px 26px;background:rgba(10,0,20,.6);border:1px solid var(--c);height:238px;position:relative;box-shadow:inset 0 0 40px rgba(0,0,0,.3)}
.pn h3{font-size:14px;font-weight:600;letter-spacing:5px;color:var(--c);text-shadow:0 0 10px var(--c);margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.12)}
.pn li{list-style:none;font-size:17px;font-weight:600;padding:6px 0 6px 26px;position:relative}
.pn li:before{content:"";position:absolute;left:4px;top:50%;width:9px;height:9px;margin-top:-4.5px;background:var(--c);transform:rotate(45deg);box-shadow:0 0 8px var(--c)}
.pn li em{font-style:normal;font-weight:400;font-size:13px;color:var(--dim);margin-left:6px}
.quote{margin-top:22px;height:98px;border-radius:18px;text-align:center;padding-top:20px;background:linear-gradient(90deg,transparent,rgba(255,45,143,.2),transparent);border-top:1px solid rgba(255,45,143,.5);border-bottom:1px solid rgba(0,245,255,.5)}
.quote p{font-size:22px;font-weight:600;font-style:italic;text-shadow:0 0 14px var(--pink)}
.quote span{display:block;font-size:12px;letter-spacing:5px;color:var(--gold);margin-top:8px}
.foot{position:absolute;left:80px;right:80px;bottom:22px;display:flex;justify-content:space-between;font-size:12px;color:var(--dim);border-top:1px solid rgba(255,255,255,.15);padding-top:14px}
.foot b{color:var(--gold);font-weight:400}
h1{background:linear-gradient(180deg,#fff 35%,#ffb3dd);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 16px #ff2d8f) drop-shadow(0 0 40px rgba(255,45,143,.6))}
.beam{position:absolute;top:-40px;width:300px;height:1000px;background:linear-gradient(180deg,var(--b),transparent 85%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);transform-origin:50% 0;opacity:.28;mix-blend-mode:screen}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 4px);pointer-events:none}
.sp{position:absolute;background:var(--c);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 6px var(--c))}
.stats{background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(10,0,20,.7));box-shadow:0 0 30px rgba(0,245,255,.15)}
.feat{overflow:hidden;box-shadow:0 0 44px rgba(255,215,0,.4),0 0 90px rgba(255,45,143,.2),inset 0 0 50px rgba(255,215,0,.1)}
.feat:after{content:"";position:absolute;top:0;bottom:0;width:180px;left:-260px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.2),transparent);transform:skewX(-20deg);animation:sweep 5s ease-in-out infinite}
@keyframes sweep{0%,55%{left:-260px}100%{left:1200px}}
@keyframes spin{to{transform:rotate(360deg)}}
.eye{overflow:visible;box-shadow:0 0 34px var(--gold),0 0 70px rgba(255,45,143,.5),inset 0 0 26px rgba(255,45,143,.5)}
.eye:after{content:"";position:absolute;inset:-14px;border-radius:50%;border:2px dashed rgba(255,215,0,.65);animation:spin 24s linear infinite}
.eye svg:not(.crown){width:104px;height:104px}
.eye svg.crown{width:46px;height:auto;top:-40px;z-index:2}
.live{position:absolute;top:18px;right:24px;font-size:12px;font-weight:800;letter-spacing:3px;padding:5px 14px;border-radius:20px;background:var(--pink);box-shadow:0 0 18px var(--pink)}
.pc{background:linear-gradient(135deg,rgba(255,255,255,.1),rgba(255,255,255,.02));box-shadow:0 0 22px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.18)}
.pn{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(10,0,20,.65) 45%)}
.pn:before,.pn:after{content:"";position:absolute;width:16px;height:16px;border:0 solid var(--c);opacity:.9}
.pn:before{top:8px;left:8px;border-top-width:2px;border-left-width:2px}
.pn:after{bottom:8px;right:8px;border-bottom-width:2px;border-right-width:2px}
.quote p:before{content:"✦ ";color:var(--gold)}
.quote p:after{content:" ✦";color:var(--gold)}
.lp{position:absolute;inset:0;border-radius:50%;overflow:hidden;cursor:pointer;z-index:1}
.lp .ly{position:absolute;inset:0}
.lp img,.lp video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none}
.eye .lp svg{width:100%;height:100%;filter:none}
.lp .vid{opacity:0;transition:opacity 1s ease}
.lp .vid.show{opacity:1}
.vph{position:absolute;inset:0;background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.55),transparent 38%),linear-gradient(135deg,#00f5ff,#c026d3,#ff2d8f);background-size:220% 220%;animation:pan 4s ease-in-out infinite alternate}
@keyframes pan{to{background-position:100% 100%}}
.vs{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;background:#fff;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:pls 1.8s ease-in-out infinite}
@keyframes pls{50%{transform:scale(1.7) rotate(45deg);opacity:.55}}
@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes rot{to{--a:360deg}}
.feat{border:0}
.feat:before{content:"";position:absolute;inset:0;padding:2px;border-radius:22px;background:conic-gradient(from var(--a),#ffd700,#ff2d8f,#00f5ff,#c026d3,#ffd700);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:rot 6s linear infinite}
.feat h2{background:linear-gradient(90deg,#fff,#ffd700 60%,#ff9ad5);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 14px rgba(255,215,0,.6))}
.wm{position:absolute;right:130px;top:50%;width:260px;height:260px;margin-top:-130px;opacity:.07}
.chips{display:flex;gap:8px;margin-top:12px}
.chips b{font-size:11px;font-weight:600;letter-spacing:2px;padding:4px 12px;border-radius:20px;border:1px solid rgba(255,215,0,.6);background:rgba(255,215,0,.1);color:var(--gold)}
.eq{position:absolute;right:30px;bottom:24px;display:flex;gap:5px;align-items:flex-end;height:44px}
.eq i{width:6px;height:8px;border-radius:3px;background:linear-gradient(var(--gold),var(--pink));animation:eqb 1s ease-in-out infinite alternate}
@keyframes eqb{to{height:44px}}
.pc{display:flex;align-items:center;gap:18px;padding:0 16px 0 30px}
.pc .tx{min-width:0}
.pc span{display:block;font-size:12px;line-height:1.3}
.av{flex:none;width:80px;height:80px;border-radius:50%;overflow:hidden;position:relative;border:2px solid var(--c);box-shadow:0 0 20px var(--c);outline:1px dashed rgba(255,255,255,.4);outline-offset:4px;cursor:pointer;background:rgba(0,0,0,.3)}
.av svg,.av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.av img{display:none}
/* LITE MODE: ringanin HP */
.aur{filter:none;opacity:.1;-webkit-mask:radial-gradient(ellipse at center,#000,transparent 70%);mask:radial-gradient(ellipse at center,#000,transparent 70%)}
.beam{mix-blend-mode:normal;opacity:.16}
.scan{display:none}
h1{background:none;-webkit-text-fill-color:#fff;color:#fff;text-shadow:0 0 18px var(--pink);filter:none}
.feat h2{background:none;-webkit-text-fill-color:#ffe9a8;color:#ffe9a8;text-shadow:0 0 14px var(--gold);filter:none}
.feat:before,.feat:after,.eye:after,.vph{animation:none}
.feat:after{display:none}
.feat{box-shadow:0 0 24px rgba(255,215,0,.3)}
.stats,.pc{box-shadow:none}
.dot{box-shadow:none!important}
.sp{filter:none}
.eq i{height:44px;transform-origin:bottom;transform:scaleY(.3);animation-name:eqs}
@keyframes eqs{to{transform:scaleY(1)}}
/* AURA PP: nyala pas video fade in, mati pas fade out */
.eye{transition:border-color 1s ease}
.eye.on{border-color:#fff}
.aura,.aura2{position:absolute;border-radius:50%;pointer-events:none;opacity:0;transition:opacity 1s ease,transform 1s ease;will-change:opacity,transform}
.aura{inset:-34px;transform:scale(.7);background:radial-gradient(circle,transparent 40%,rgba(255,255,255,.55) 48%,rgba(255,45,143,.8) 54%,rgba(192,38,211,.4) 64%,transparent 72%)}
.aura2{inset:-22px;transform:scale(.85);background:conic-gradient(#ffd700,#ff2d8f,#00f5ff,#c026d3,#ffd700);-webkit-mask:radial-gradient(circle,transparent 56%,#000 59%,#000 64%,transparent 67%);mask:radial-gradient(circle,transparent 56%,#000 59%,#000 64%,transparent 67%)}
.eye.on .aura{opacity:1;transform:scale(1);animation:apul 1.4s ease-in-out infinite alternate}
.eye.on .aura2{opacity:1;transform:scale(1);animation:arot 3.5s linear infinite}
@keyframes apul{to{transform:scale(1.1);opacity:.75}}
@keyframes arot{to{transform:rotate(360deg)}}
/* AURA v2: fade di wrapper, animasi di dalam (biar nggak loncat) */
.aw{position:absolute;inset:0;pointer-events:none;opacity:0;visibility:hidden;transition:opacity 1.2s ease,visibility 0s linear 1.2s}
.eye.on .aw{opacity:1;visibility:visible;transition:opacity 1.2s ease}
.aw i{position:absolute;border-radius:50%;will-change:transform}
.aw .h{inset:-34px;background:radial-gradient(circle,transparent 44%,rgba(255,45,143,.6) 51%,rgba(192,38,211,.3) 62%,transparent 72%);animation:hp 2.4s ease-in-out infinite alternate}
@keyframes hp{from{transform:scale(.94)}to{transform:scale(1.06)}}
.aw .c1,.aw .c2{-webkit-mask:radial-gradient(circle,transparent 67.5%,#000 68.8%,#000 71%,transparent 72.2%);mask:radial-gradient(circle,transparent 67.5%,#000 68.8%,#000 71%,transparent 72.2%)}
.aw .c1{inset:-20px;background:conic-gradient(from 0deg,transparent 0 40%,rgba(255,215,0,.15) 55%,#ffd700 85%,#fff 100%);animation:arot 3s linear infinite}
.aw .c2{inset:-30px;background:conic-gradient(from 180deg,transparent 0 45%,rgba(0,245,255,.15) 60%,#00f5ff 88%,#fff 100%);animation:arot 4.5s linear infinite reverse}
.aw .rp{inset:0;border:2px solid rgba(255,255,255,.75);animation:rip 2.2s ease-out infinite}
@keyframes rip{from{transform:scale(1);opacity:.8}to{transform:scale(1.55);opacity:0}}
.lp video::-webkit-media-controls,.lp video::-webkit-media-controls-overlay-play-button,.lp video::-webkit-media-controls-start-playback-button,.lp video::-webkit-media-controls-panel{display:none!important;-webkit-appearance:none}
/* UKURAN: kanvas 640px biar tampil besar di chat, tinggi otomatis */
#stage{width:640px;height:auto}
.aur{width:640px}
.content{position:relative;inset:auto;padding:30px 28px 80px}
.tag{font-size:12px;letter-spacing:5px}
h1{font-size:50px;margin-top:8px}
.sub{font-size:14px;letter-spacing:7px}
.line{margin:14px 10px 0}
.stats{margin-top:18px;height:76px}
.stat b{font-size:24px}
.stat span{font-size:10px;letter-spacing:2px}
.feat{height:196px;padding:0 20px 0 42px;gap:56px;margin-top:20px}
.eye{width:112px;height:112px}
.eye svg.crown{width:40px;top:-34px}
.feat h2{font-size:50px}
.feat p{font-size:14px;letter-spacing:2px}
.feat small{font-size:12px}
.chips b:nth-child(3){display:none}
.wm{right:30px;width:220px;height:220px;margin-top:-110px}
.eq{right:24px;bottom:20px}
@keyframes sweep{0%,55%{left:-260px}100%{left:640px}}
.row{gap:10px;margin-top:18px}
.pc{gap:10px;padding:0 10px 0 14px;height:104px}
.av{width:52px;height:52px;outline-offset:3px}
.pc b{font-size:20px;margin-top:3px}
.pc i{font-size:10px;letter-spacing:3px}
.pc span{font-size:10px}
.grid{gap:12px;margin-top:18px}
.pn{height:auto;min-height:190px;padding:18px 14px}
.pn h3{font-size:12px;letter-spacing:3px;margin-bottom:10px;padding-bottom:8px}
.pn li{font-size:15px;padding:5px 0 5px 20px}
.pn li em{font-size:11px;margin-left:5px}
.quote{margin-top:18px;height:88px;padding-top:18px}
.quote p{font-size:18px}
.quote span{font-size:11px}
.foot{left:28px;right:28px;font-size:11px}
</style>
</head>
<body>
<div id="wrap"><div id="stage">
<div class="aur" style="top:110px;background:var(--pink)"></div>
<div class="aur" style="top:600px;background:var(--cyan)"></div>
<div class="aur" style="top:1050px;background:var(--purple)"></div>
<div id="dots"></div>
<svg class="hex" style="left:20px;top:58px" viewBox="-32 -32 64 64"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#ff2d8f" stroke-width="1.5"/></svg>
<svg class="hex" style="right:20px;top:58px" viewBox="-32 -32 64 64"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#00f5ff" stroke-width="1.5"/></svg>
<svg class="hex" style="left:20px;bottom:50px" viewBox="-32 -32 64 64"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#c026d3" stroke-width="1.5"/></svg>
<svg class="hex" style="right:20px;bottom:50px" viewBox="-32 -32 64 64"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#ffd700" stroke-width="1.5"/></svg>
<div class="beam" style="left:-20px;--b:#ff2d8f;transform:rotate(18deg)"></div>
<div class="beam" style="left:170px;--b:#fff;transform:rotate(0deg);opacity:.15"></div>
<div class="beam" style="left:360px;--b:#00f5ff;transform:rotate(-18deg)"></div>
<div id="sp"></div>
<div class="vig"></div><div class="scan"></div>

<div class="content">
  <div class="tag">✦ &nbsp;OSHI NO KO &nbsp;×&nbsp; __BOT__&nbsp; ✦</div>
  <h1>__BOT__</h1>
  <div class="sub">ACKNOWLEDGEMENT &amp; CREDITS</div>
  <div class="line"></div>

  <div class="stats">
    <div class="stat"><b style="color:var(--pink)">4</b><span>Contributor</span></div>
    <div class="stat"><b style="color:var(--cyan)">3</b><span>Roles</span></div>
    <div class="stat"><b style="color:var(--gold)">__VER__</b><span>Version</span></div>
  </div>

  <div class="feat"><div class="live">● LIVE</div><svg class="wm" viewBox="-50 -50 100 100"><path d="M0-48C4-14 14-4 48 0 14 4 4 14 0 48-4 14-14 4-48 0-14-4-4-14 0-48z" fill="#fff"/></svg><div class="eq"><i style="animation-duration:.9s"></i><i style="animation-duration:1.3s"></i><i style="animation-duration:.7s"></i><i style="animation-duration:1.1s"></i><i style="animation-duration:.8s"></i><i style="animation-duration:1.4s"></i><i style="animation-duration:1s"></i></div>
    <div class="eye">
      <svg class="crown" viewBox="-20 -14 40 28"><path d="M-18 10V-8l9 9 9-14 9 14 9-9V10z" fill="#ffd700"/></svg>
      <div class="aw"><i class="h"></i><i class="c2"></i><i class="c1"></i><i class="rp"></i></div><div class="lp" id="lp" title="Tap untuk ganti foto / video">
<div class="ly"><svg viewBox="0 0 100 100"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6bbd"/><stop offset="1" stop-color="#6a1b9a"/></linearGradient></defs><rect width="100" height="100" fill="url(#pg)"/><circle cx="50" cy="40" r="17" fill="#ffe3f1"/><path d="M14 100c0-24 15-36 36-36s36 12 36 36z" fill="#ffe3f1"/></svg><img id="lpImg" alt=""></div>
<div class="ly vid" id="lpVid"><div class="vph"><i class="vs"></i></div><img id="lpG" alt=""><video id="lpV" muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture poster="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></video></div>
<input type="file" id="lpf" accept="image/*,video/*" multiple hidden>
</div>
    </div>
    <div>
      <div class="lbl">★ CREATOR</div>
      <h2>__MAIN__</h2>
      <p>CREATOR &amp; OWNER UTAMA</p>
      <small>Founder &amp; Version Creator</small><div class="chips"><b>★ FOUNDER</b><b>Nakano™</b><b>OWNER UTAMA</b></div>
    </div>
  </div>

  <div class="row">
    <div class="pc" style="--c:var(--purpleL)"><div class="av" data-up="1" data-k="Max"><svg viewBox="0 0 100 100"><rect width="100" height="100" style="fill:var(--c);opacity:.28"/><circle cx="50" cy="40" r="17" fill="#fff" opacity=".85"/><path d="M14 100c0-24 15-36 36-36s36 12 36 36z" fill="#fff" opacity=".85"/></svg><img alt=""></div><div class="tx"><i>Owner</i><b>__O1__</b><span>Owner</span></div></div>
    <div class="pc" style="--c:var(--purpleL)"><div class="av" data-up="1" data-k="Willz"><svg viewBox="0 0 100 100"><rect width="100" height="100" style="fill:var(--c);opacity:.28"/><circle cx="50" cy="40" r="17" fill="#fff" opacity=".85"/><path d="M14 100c0-24 15-36 36-36s36 12 36 36z" fill="#fff" opacity=".85"/></svg><img alt=""></div><div class="tx"><i>Owner</i><b>__O2__</b><span>Owner</span></div></div>
    <div class="pc" style="--c:var(--cyan)"><div class="av" style="cursor:default"><svg viewBox="0 0 100 100"><rect width="100" height="100" style="fill:var(--c);opacity:.2"/><rect x="30" y="30" width="40" height="40" rx="6" fill="none" style="stroke:var(--c)" stroke-width="4"/><path d="M40 20v10M60 20v10M40 70v10M60 70v10M20 40h10M20 60h10M70 40h10M70 60h10" style="stroke:var(--c)" stroke-width="4" fill="none"/></svg></div><div class="tx"><i>Developer</i><b>Nakano™</b><span>Tim Pengembang Itsuki Nakano Bot</span></div></div>
  </div>

  <div class="grid">
    <div class="pn" style="--c:var(--gold)"><h3>🕊 MAIN FOUNDATION</h3><ul>
      <li>Allah SWT<em>The Creator</em></li><li>Agama Islam<em>Way of Life</em></li><li>Open Source Community</li></ul></div>
    <div class="pn" style="--c:var(--pink)"><h3>🌠 INSPIRATION</h3><ul>
      <li>いつき～なかの✨ Itsuki Nakano<em>The Brightest Assistent</em></li><li>Itsuki Nakano<em>Main Concept</em></li><li>Negi Haruba<em>Original Author</em></li></ul></div>
    <div class="pn" style="--c:var(--cyan)"><h3>💻 BUILT WITH</h3><ul>
      <li>Node.js<em>Runtime</em></li><li>Baileys<em>WA Library</em></li><li>JavaScript<em>Language</em></li><li>Axios<em>HTTP Client</em></li></ul></div>
    <div class="pn" style="--c:var(--purpleL)"><h3>🌐 SERVICES &amp; THANKS</h3><ul>
      <li>Google Cloud<em>AI Engine</em></li><li>GitHub · NPM · Panel</li><li>Semua Tester<em>Bug Hunter</em></li><li>User Setia<em>Usage</em></li></ul></div>
  </div>

  <div class="quote"><p>“Aku menyukai semua orang yang menyukaiku”</p><span>— ITSUKI NAKANO —</span></div>
</div>

<div class="foot"><span>✦ Inspired by Itsuki Nakano · Itsuki Nakano</span><b>★</b><span>Itsuki Nakano Bot · v__VER__</span></div>
</div></div>
<script>
(function(){
var s=document.getElementById('stage'),w=document.getElementById('wrap'),d=document.getElementById('dots');
function r(n){var x=Math.sin(n)*10000;return x-Math.floor(x)}
var C=['#ff2d8f','#00f5ff','#ffd700','#e879f9'];
for(var i=0;i<30;i++){var e=document.createElement('div'),z=r(i*1.9)*2.6+1,c=C[Math.floor(r(i*5.1)*4)];
e.className='dot';e.style.cssText='left:'+r(i*7.3)*640+'px;top:'+r(i*3.7)*s.offsetHeight+'px;width:'+z+'px;height:'+z+'px;background:'+c+';box-shadow:0 0 8px '+c+';opacity:'+(r(i*4.1)*.5+.25);d.appendChild(e)}
var sp=document.getElementById('sp');
for(var j=0;j<8;j++){var q=document.createElement('div'),zz=r(j*2.7)*18+10;q.className='sp';q.style.cssText='--c:'+C[j%4]+';left:'+r(j*9.1)*620+'px;top:'+r(j*6.3)*(s.offsetHeight-50)+'px;width:'+zz+'px;height:'+zz+'px;opacity:'+(r(j*3.3)*.4+.4);sp.appendChild(q)}
/* LIVE PHOTO: isi dengan URL / data URI. Kosong = placeholder */
var LIVE_PHOTO='__LIVE_PHOTO__',LIVE_VIDEO='__LIVE_VIDEO__',LIVE_GIF='__LIVE_GIF__',GIFMS=__GIFMS__;var HOLD=__HOLD__,AURA=__AURA__;
var lp=document.getElementById('lp'),im=document.getElementById('lpImg'),vd=document.getElementById('lpV'),vl=document.getElementById('lpVid'),lf=document.getElementById('lpf'),tm,hv=false;
vd.muted=true;vd.loop=true;var EY=document.querySelector('.eye'),gi=document.getElementById('lpG'),hg=false;
function setPhoto(s){im.src=s;im.style.display='block'}
function setVideo(s){vd.src=s;vd.style.display='block';hv=true}
function cycle(){clearTimeout(tm);vl.classList.remove('show');EY.classList.remove('on');setTimeout(function(){vd.pause();if(hg)gi.removeAttribute('src')},1100);
tm=setTimeout(function(){if(hg){gi.style.display='none';gi.removeAttribute('src');gi.src=LIVE_GIF;gi.style.display='block'}else if(hv){vd.currentTime=0;var p=vd.play();if(p&&p.catch)p.catch(function(){})}
vl.classList.add('show');if(AURA)EY.classList.add('on');
var d=hg?GIFMS:((hv&&vd.duration&&isFinite(vd.duration))?Math.min(vd.duration*1000,8000):4000);
tm=setTimeout(cycle,Math.max(d-1000,1500))},HOLD)}
if(LIVE_PHOTO)setPhoto(LIVE_PHOTO);if(LIVE_GIF)hg=true;else if(LIVE_VIDEO)setVideo(LIVE_VIDEO);
lp.addEventListener('click',function(){lf.click()});
lf.addEventListener('change',function(){Array.prototype.forEach.call(lf.files,function(f){var rd=new FileReader();rd.onload=function(){if(f.type.indexOf('image')===0)setPhoto(rd.result);else if(f.type.indexOf('video')===0){setVideo(rd.result);cycle()}};rd.readAsDataURL(f)})});
cycle();
/* PP OWNER: isi URL / data URI. Kosong = placeholder */
var AV={Max:'__AV1__',Willz:'__AV2__'};
document.querySelectorAll('.av[data-up]').forEach(function(a){var f=document.createElement('input');f.type='file';f.accept='image/*';f.hidden=true;a.appendChild(f);var m=a.querySelector('img');
if(AV[a.dataset.k]){m.src=AV[a.dataset.k];m.style.display='block'}
f.addEventListener('click',function(e){e.stopPropagation()});
a.addEventListener('click',function(){f.click()});
f.addEventListener('change',function(){var x=f.files[0];if(!x)return;var rd=new FileReader();rd.onload=function(){m.src=rd.result;m.style.display='block'};rd.readAsDataURL(x)})});
function fit(){var k=Math.min(1.6,w.clientWidth/640);s.style.transform='scale('+k+')';w.style.height=(s.offsetHeight*k)+'px'}
addEventListener('resize',fit);fit();
})();
</script>
</body>
</html>
`

const V3_DEFAULT_NAMES = ['AlwaysLennz ', 'Max', 'Willz']
const V3_MAX_VIDEO = 1.5 * 1024 * 1024
const v3Cache = new Map()   // url -> { at, buf }
const V3_CACHE_TTL = 10 * 60 * 1000

const v3Esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const v3Cfg = () => config.tqto || {}

async function v3Fetch(url) {
    const hit = v3Cache.get(url)
    if (hit && Date.now() - hit.at < V3_CACHE_TTL) return hit.buf
    const { default: axios } = require('axios')
    const buf = Buffer.from((await axios.get(url, { responseType: 'arraybuffer', timeout: 10000 })).data)
    v3Cache.set(url, { at: Date.now(), buf })
    return buf
}

const os = require('os')
const crypto = require('crypto')
const { spawn } = require('child_process')
const v3GifCache = new Map()
let v3FF = null

async function v3FindFfmpeg() {
    if (v3FF) return v3FF
    const cands = [process.env.FFMPEG_BIN, 'ffmpeg']
    try { cands.push(require('ffmpeg-static')) } catch { }
    for (const bin of cands.filter(Boolean)) {
        const ok = await new Promise(res => {
            const p = spawn(bin, ['-version'], { stdio: 'ignore' })
            p.on('error', () => res(false))
            p.on('close', c => res(c === 0))
        })
        if (ok) { v3FF = bin; return v3FF }
    }
    throw new Error('ffmpeg tidak ditemukan')
}

function v3RunFfmpeg(bin, inFile, outFile, size, fps) {
    return new Promise((resolve, reject) => {
        const vf = `fps=${fps},scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size},split[s0][s1];[s0]palettegen=max_colors=64[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5`
        const p = spawn(bin, ['-hide_banner', '-y', '-t', '6', '-i', inFile, '-vf', vf, '-loop', '0', outFile], { stdio: ['ignore', 'ignore', 'pipe'] })
        let err = ''
        p.stderr.on('data', d => { err += d; if (err.length > 6000) err = err.slice(-3000) })
        p.on('error', reject)
        p.on('close', c => {
            if (c !== 0) return reject(new Error('ffmpeg exit ' + c + ' ' + err.slice(-200)))
            const mt = err.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/)
            const sec = mt ? (+mt[1]) * 3600 + (+mt[2]) * 60 + parseFloat(mt[3]) : 5
            resolve({ ms: Math.round(Math.max(2, Math.min(sec, 6)) * 1000) })
        })
    })
}

// video → GIF kecil (img animasi selalu jalan di WebView WA, <video> sering diblokir autoplay)
async function v3Gif(src) {
    if (!src || String(src).startsWith('data:')) return null
    const hit = v3GifCache.get(src)
    if (hit && Date.now() - hit.at < V3_CACHE_TTL * 3) return hit.val
    let val = null
    const tmp = path.join(os.tmpdir(), 'tqto_' + crypto.randomBytes(5).toString('hex'))
    try {
        const bin = await v3FindFfmpeg()
        await fs.promises.writeFile(tmp + '.mp4', await v3Fetch(src))
        for (const [size, fps] of [[160, 12], [128, 10], [96, 8]]) {
            const r = await v3RunFfmpeg(bin, tmp + '.mp4', tmp + '.gif', size, fps)
            const out = await fs.promises.readFile(tmp + '.gif')
            if (out.length <= 1.2 * 1024 * 1024) { val = { uri: 'data:image/gif;base64,' + out.toString('base64'), ms: r.ms }; break }
        }
    } catch (e) {
        console.error('[tqto v3] konversi video → gif gagal:', e.message)
    } finally {
        fs.promises.unlink(tmp + '.mp4').catch(() => { })
        fs.promises.unlink(tmp + '.gif').catch(() => { })
    }
    v3GifCache.set(src, { at: Date.now(), val })
    return val
}

async function v3ToDataUri(buf, size = 288) {
    const sharp = require('sharp')
    const out = await sharp(Buffer.from(buf)).resize(size, size, { fit: 'cover', position: 'centre' }).jpeg({ quality: 76 }).toBuffer()
    return 'data:image/jpeg;base64,' + out.toString('base64')
}

// prioritas: URL di config → PP WhatsApp → images/pp-kosong
async function v3Photo(sock, url, num) {
    let buf = null
    try { if (url) buf = await v3Fetch(url) } catch { buf = null }
    if (!buf && num) {
        try {
            const pp = await sock.profilePictureUrl(num + '@s.whatsapp.net', 'image')
            if (pp) buf = await v3Fetch(pp)
        } catch { buf = null }
    }
    if (!buf) { try { buf = await hsAsset.buffer('images/pp-kosong') } catch { buf = null } }
    if (!buf) return ''
    try { return await v3ToDataUri(buf) } catch { return '' }
}

async function v3Video(src) {
    if (!src) return ''
    if (String(src).startsWith('data:video')) return src
    try {
        const buf = await v3Fetch(src)
        if (buf.length > V3_MAX_VIDEO) { console.error('[tqto v3] video > 1.5 MB, dilewati'); return '' }
        return 'data:video/mp4;base64,' + buf.toString('base64')
    } catch (e) {
        console.error('[tqto v3] video gagal diambil:', e.message)
        return ''
    }
}

function v3Owners(db) {
    const cfg = v3Cfg().owners || {}
    const names = db?.setting?.('ownerNames') || {}
    const clean = n => String(n || '').replace(/[^0-9]/g, '')
    const main = [].concat(config.owner?.number || []).map(clean).filter(n => n.length >= 10)
    const others = (Array.isArray(db?.data?.owner) ? db.data.owner : []).map(clean).filter(n => n.length >= 10 && !main.includes(n))
    const auto = [main[0], others[0], others[1]]
    return ['main', 'owner1', 'owner2'].map((k, i) => {
        const c = cfg[k] || {}
        const num = clean(c.number) || auto[i] || ''
        const nm = c.name || (num && (names[num] || db?.getUser?.(num + '@s.whatsapp.net')?.name)) || V3_DEFAULT_NAMES[i]
        return { num: num.length >= 10 ? num : '', name: nm, photo: c.photo || '' }
    })
}

async function v3BuildHtml(sock, db, botName, version) {
    const live = v3Cfg().live || {}
    const owners = v3Owners(db)
    const [p0, p1, p2, gif] = await Promise.all([
        v3Photo(sock, live.photo || owners[0].photo, owners[0].num),
        v3Photo(sock, owners[1].photo, owners[1].num),
        v3Photo(sock, owners[2].photo, owners[2].num),
        v3Gif(live.video)
    ])
    const vid = (!gif && live.video) ? await v3Video(live.video) : ''
    const hold = Math.max(1, Math.min(10, Number(live.photoHold) || 3)) * 1000
    const map = {
        __BOT__: v3Esc(String(botName).toUpperCase()), __VER__: v3Esc(version),
        __MAIN__: v3Esc(owners[0].name), __O1__: v3Esc(owners[1].name), __O2__: v3Esc(owners[2].name),
        __LIVE_PHOTO__: p0, __LIVE_VIDEO__: vid, __LIVE_GIF__: gif ? gif.uri : '', __GIFMS__: String(gif ? gif.ms : 4000), __AV1__: p1, __AV2__: p2,
        __HOLD__: String(hold), __AURA__: live.aura === false ? 'false' : 'true'
    }
    return TQTO_HTML.replace(/__[A-Z0-9]+(?:_[A-Z0-9]+)*__/g, k => (k in map ? map[k] : k))
}

async function v3SendLegacy(sock, m, html, botName, trustedUrl) {
    const { generateWAMessageFromContent, proto, generateMessageIDV2 } = require('nakano')
    const responseId = generateMessageIDV2()
    const unifiedData = Buffer.from(JSON.stringify({
        response_id: responseId,
        sections: [{ view_model: { primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: html, trusted_sources: [trustedUrl] }, __typename: 'GenAISingleLayoutViewModel' } }]
    })).toString('base64')
    const content = {
        messageContextInfo: {
            deviceListMetadata: {}, deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: botName, botResponseId: responseId,
                richResponseSourcesMetadata: { sources: [{ source_type: 'THIRD_PARTY', source_display_name: botName, source_subtitle: 'Credits', source_url: trustedUrl }] }
            }
        },
        botForwardedMessage: { message: { richResponseMessage: {
            messageType: 1,
            submessages: [{ messageType: proto.AIRichResponseSubMessageType.AI_RICH_RESPONSE_TEXT, messageText: botName }],
            unifiedResponse: { data: unifiedData },
            contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: '0@bot' }, forwardOrigin: 4 }
        } } }
    }
    const msg = generateWAMessageFromContent(m.chat, content, { messageId: generateMessageIDV2() })
    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

async function sendTqtoHtml(sock, m, db, botName, version) {
    const trustedUrl = config.info?.website || 'https://sc.hoshino-ai.my.id'
    const html = await v3BuildHtml(sock, db, botName, version)
    try {
        const { AIRich } = require('nakano')
        if (typeof AIRich !== 'function') throw new Error('AIRich tidak tersedia')
        const rich = new AIRich(sock).setTitle('🌸 ' + botName).setFooter('Credits • Inspired by Itsuki Nakano')
        try { await rich.send(m.chat, { quoted: m, bypassDownload: false }) }
        catch { rich.addText('Memuat...', { id: 'tqto_load' }); await rich.send(m.chat, { quoted: m, bypassDownload: false }) }
        rich.addSection({ view_model: { __typename: 'GenAISingleLayoutViewModel', primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', trusted_sources: [trustedUrl, 'https://wa.me'], payload: html } } })
        await rich.sendEdit()
    } catch (e) {
        console.error('[tqto v3] AIRich gagal, pakai relay manual:', e?.message || e)
        await v3SendLegacy(sock, m, html, botName, trustedUrl)
    }
}

async function handler(m, { sock, db }) {
    const botName   = config.bot?.name    || 'Itsuki Nakano Bot'
    const version   = config.bot?.version || '1.0.0'
    const developer = 'Nakano–OFC'

    // prioritas: .settqto (db tqtoVariant 1/2/3) → config.tqto.style → config.bot.tqtoStyle
    const fallbackStyle = v3Cfg().style || config.bot?.tqtoStyle || 'v1'
    let mode = 'v1'
    try {
        const current = db?.setting?.('tqtoVariant')
        const c = String(current ?? '').replace(/^v/i, '')
        if (c === '3') mode = 'v3'
        else if (c === '2') mode = 'v2'
        else if (c === '1') mode = 'v1'
        else mode = fallbackStyle
    } catch {
        mode = fallbackStyle
    }
    mode = String(mode).toLowerCase()

    // =========================
    // ✨ V3 (HTML LIVE)
    // =========================
    if (mode === 'v3') {
        try {
            return await sendTqtoHtml(sock, m, db, botName, version)
        } catch (e) {
            console.error('[tqto v3] Error, fallback ke v1:', e.message)
            mode = 'v1'
        }
    }

    // =========================
    // 🚀 V2 (CANVAS)
    // =========================
    if (mode === 'v2') {
        const creditGroups = [
            {
                title: 'Creator',
                color: COLORS.gold,
                icon: 'crown',
                featured: true,
                entries: [
                    { name: 'AlwaysLennz ', role: 'Creator & Owner Utama' },
                ]
            },
            {
                title: 'Owner',
                color: COLORS.purpleLight,
                icon: 'shield',
                entries: [
                    { name: 'Max', role: 'Owner' },
                    { name: 'Willz', role: 'Owner' },
                ]
            },
            {
                title: 'Developer',
                color: COLORS.cyan,
                icon: 'chip',
                entries: [
                    { name: 'Nakano™', role: 'Tim Pengembang Itsuki Nakano Bot' },
                ]
            },
        ]

        try {
            const imgBuf = await renderCreditsCanvas(botName, version, creditGroups)

            const saluranId   = config.saluran?.id   || 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'
            const saluranName = config.saluran?.name || botName

            return sock.sendMessage(m.chat, {
                image: imgBuf,
                caption:
                    `✨ *${botName} — CREDITS*\n\n` +
                    `> Terima kasih sudah menjadi bagian dari perjalanan ini~ ❤️\n` +
                    `> _"Aku menyukai semua orang yang menyukaiku"_ — Itsuki Nakano`,
                contextInfo: {
                    forwardingScore: 999,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: saluranId,
                        newsletterName: saluranName,
                        serverMessageId: 127
                    }
                }
            }, { quoted: m })

        } catch (e) {
            console.error('[tqto v2 canvas] Error:', e.message)
            return m.reply(`⚠️ Canvas render gagal: ${e.message}`)
        }
    }

    // =========================
    // 🌸 V1 (ASLI - NO TOUCH)
    // =========================

    let txt = `───  ✨ *ACKNOWLEDGEMENT* ───\n\n`
    txt += `> "Segala puji bagi Allah SWT, Tuhan semesta alam, yang telah memberikan kemudahan dalam pengembangan bot ini."\n\n`

    txt += `╭─「 🕊️ *MAIN FOUNDATION* 」\n`
    txt += `│ ✦ *Allah SWT* (The Creator)\n`
    txt += `│ ✦ *Agama Islam* (Way of Life)\n`
    txt += `│ ✦ *AlwaysLennz * (Creator & Owner Utama)\n`
    txt += `│ ✦ *Max* (Owner)\n`
    txt += `│ ✦ *Willz* (Owner)\n`
    txt += `╰───────────────\n\n`

    txt += `╭─「 🌠 *INSPIRATION* 」\n`
    txt += `│ ✦ * Itsuki Nakano* (The Brightest Assistent)\n`
    txt += `│ ✦ *Itsuki Nakano* (Main Concept)\n`
    txt += `│ ✦ *Negi Haruba* (Original Author)\n`
    txt += `╰───────────────\n\n`

    txt += `╭─「 💻 *BUILT WITH* 」\n`
    txt += `│ ✦ *Node.js* (Runtime)\n`
    txt += `│ ✦ *Baileys* (WA Library)\n`
    txt += `│ ✦ *JavaScript* (Language)\n`
    txt += `│ ✦ *Axios* (HTTP Client)\n`
    txt += `╰───────────────\n\n`

    txt += `╭─「 🌐 *SERVICES* 」\n`
    txt += `│ ✦ *Google Cloud* (AI Engine)\n`
    txt += `│ ✦ *GitHub* (Repository)\n`
    txt += `│ ✦ *Provider VPS/Panel*\n`
    txt += `│ ✦ *NPM* (Package Manager)\n`
    txt += `╰───────────────\n\n`

    txt += `╭─「 💖 *SPECIAL THANKS* 」\n`
    txt += `│ • *Nakano™* (Tim Pengembang Itsuki Nakano Bot)\n`
    txt += `│ • *Semua Tester* (Bug Hunter)\n`
    txt += `│ • *User Setia* (Usage)\n`
    txt += `│ • *Open Source Community*\n`
    txt += `╰───────────────\n\n`

    txt += `╭─「 📋 *sʏsᴛᴇᴍ ɪɴꜰᴏ* 」\n`
    txt += `│ 🤖 \`ɴᴀᴍᴀ\`: *${botName}*\n`
    txt += `│ 📦 \`ᴠᴇʀsɪ\`: *${version}*\n`
    txt += `│ 👨‍💻 \`ᴅᴇᴠ\`: *${developer}*\n`
    txt += `╰───────────────\n\n`

    txt += `> Terimakasih telah menggunakan jasa kami.`

    const saluranId   = config.saluran?.id   || 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'
    const saluranName = config.saluran?.name || botName

    let thumbBuffer = null
    if (hsAsset.has('images/nakano')) thumbBuffer = (await hsAsset.buffer('images/nakano'))

    const contextInfo = {
        mentionedJid: [],
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: saluranId,
            newsletterName: saluranName,
            serverMessageId: 127
        }
    }

    const fakeQuoted = {
        key: { fromMe: false, participant: '0@s.whatsapp.net', remoteJid: 'status@broadcast' },
        message: {
            extendedTextMessage: {
                text: `🌟 "Kebohongan adalah cinta yang paling tulus."`,
                contextInfo: { isForwarded: true, forwardingScore: 999 }
            }
        }
    }

    // Kirim sebagai gambar (thumbnail bot) + caption; fallback ke teks biasa kalau aset belum ada
    if (thumbBuffer) {
        // batas aman caption WA ~1024 karakter; kalau kepanjangan, gambar dulu lalu teks lengkap
        if (txt.length <= 1024) {
            return sock.sendMessage(m.chat, {
                image: thumbBuffer,
                caption: txt,
                contextInfo
            }, { quoted: fakeQuoted })
        }
        await sock.sendMessage(m.chat, {
            image: thumbBuffer,
            caption: `✨ *BIG THANKS FROM - ${botName}*\n> Inspired by Itsuki Nakano • v${version}`,
            contextInfo
        }, { quoted: fakeQuoted })
    }

    await sock.sendMessage(m.chat, {
        text: txt,
        contextInfo
    }, { quoted: fakeQuoted })
}

module.exports = { config: pluginConfig, handler }