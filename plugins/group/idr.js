const crypto = require('crypto')
const nakano = require('nakano')
const { generateWAMessageFromContent, prepareWAMessageMedia } = nakano

let createCanvas = null
try { ({ createCanvas } = require('@napi-rs/canvas')) } catch {
    try { ({ createCanvas } = require('canvas')) } catch {}
}

const pluginConfig = {
    name: ['idr'],
    alias: ['copyidr', 'idroom'],
    category: 'group',
    description: 'Kartu ID Room Mobile Legends + tombol copy dan otomatis tagall (hidetag)',
    usage: '.idr <id room> [password]',
    example: '.idr 968859 mabar',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
    isAdmin: false,
    isBotAdmin: false
}

// ── HELPERS ─────────────────────────────────────────────────────────────────

// buang emoji & simbol dekoratif (canvas gak bisa render) -> ASCII aman
function clean(str, fallback = '', extra = '') {
    const re = new RegExp(`[^A-Za-z0-9 ._\\-${extra}]`, 'g')
    const out = String(str || '')
        .normalize('NFKD')
        .replace(re, '')
        .replace(/\s+/g, ' ')
        .trim()
    return out || fallback
}

function cut(s, n) { return s.length > n ? s.slice(0, n - 2) + '..' : s }

function gold(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, '#fff3c2')
    g.addColorStop(0.45, '#f4cf6a')
    g.addColorStop(0.75, '#c48a24')
    g.addColorStop(1, '#f7dc86')
    return g
}

function chamfer(ctx, x, y, w, h, c) {
    ctx.beginPath()
    ctx.moveTo(x + c, y)
    ctx.lineTo(x + w - c, y)
    ctx.lineTo(x + w, y + c)
    ctx.lineTo(x + w, y + h - c)
    ctx.lineTo(x + w - c, y + h)
    ctx.lineTo(x + c, y + h)
    ctx.lineTo(x, y + h - c)
    ctx.lineTo(x, y + c)
    ctx.closePath()
}

function hexPath(ctx, cx, cy, r, rot = 0) {
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI) / 3
        const px = cx + r * Math.cos(a)
        const py = cy + r * Math.sin(a)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.closePath()
}

function diamond(ctx, cx, cy, s) {
    ctx.beginPath()
    ctx.moveTo(cx, cy - s)
    ctx.lineTo(cx + s, cy)
    ctx.lineTo(cx, cy + s)
    ctx.lineTo(cx - s, cy)
    ctx.closePath()
    ctx.fill()
}

function sword(ctx, cx, cy, len, angle) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(angle)
    ctx.fillStyle = gold(ctx, 0, -len / 2, 0, len / 2)
    // bilah
    ctx.beginPath()
    ctx.moveTo(0, -len / 2)
    ctx.lineTo(6, -len / 2 + 14)
    ctx.lineTo(6, len * 0.16)
    ctx.lineTo(-6, len * 0.16)
    ctx.lineTo(-6, -len / 2 + 14)
    ctx.closePath()
    ctx.fill()
    // guard
    ctx.fillRect(-17, len * 0.16, 34, 6)
    // gagang
    ctx.fillRect(-3.5, len * 0.16 + 6, 7, len * 0.15)
    ctx.beginPath()
    ctx.arc(0, len * 0.16 + 6 + len * 0.15 + 4, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
}

function userIcon(ctx, cx, cy, s) {
    ctx.beginPath()
    ctx.arc(cx, cy - s * 0.35, s * 0.32, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(cx - s * 0.6, cy + s * 0.7)
    ctx.quadraticCurveTo(cx - s * 0.6, cy + s * 0.05, cx, cy + s * 0.05)
    ctx.quadraticCurveTo(cx + s * 0.6, cy + s * 0.05, cx + s * 0.6, cy + s * 0.7)
    ctx.closePath()
    ctx.fill()
}

function groupIcon(ctx, cx, cy, s) {
    ctx.globalAlpha = 0.6
    userIcon(ctx, cx - s * 0.55, cy + s * 0.05, s * 0.8)
    userIcon(ctx, cx + s * 0.55, cy + s * 0.05, s * 0.8)
    ctx.globalAlpha = 1
    userIcon(ctx, cx, cy, s)
}

function spacedText(ctx, text, x, y, spacing) {
    ctx.textAlign = 'left'
    let cx = x
    for (const ch of text) {
        ctx.fillText(ch, cx, y)
        cx += ctx.measureText(ch).width + spacing
    }
    return cx - spacing
}

function centeredSpaced(ctx, text, cx, y, spacing) {
    ctx.textAlign = 'left'
    let total = 0
    for (const ch of text) total += ctx.measureText(ch).width + spacing
    total -= spacing
    spacedText(ctx, text, cx - total / 2, y, spacing)
}

function fitFont(ctx, text, maxW, start, family, weight = 'bold') {
    let size = start
    ctx.font = `${weight} ${size}px ${family}`
    while (ctx.measureText(text).width > maxW && size > 24) {
        size -= 4
        ctx.font = `${weight} ${size}px ${family}`
    }
    return size
}

// ── CANVAS: STYLE MOBILE LEGENDS ────────────────────────────────────────────

function makeCard({ id, pass, group, user }) {
    if (!createCanvas) return null
    try {
        const W = 1000, H = 520
        const canvas = createCanvas(W, H)
        const ctx = canvas.getContext('2d')
        ctx.textBaseline = 'middle'

        // ── background ──
        const bg = ctx.createLinearGradient(0, 0, 0, H)
        bg.addColorStop(0, '#060d22')
        bg.addColorStop(0.5, '#0f2350')
        bg.addColorStop(1, '#07122b')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, W, H)

        const glow = ctx.createRadialGradient(W / 2, 240, 0, W / 2, 240, 460)
        glow.addColorStop(0, 'rgba(40,120,255,0.38)')
        glow.addColorStop(1, 'rgba(40,120,255,0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, W, H)

        // sinar diagonal
        ctx.fillStyle = 'rgba(120,190,255,0.045)'
        for (let i = 0; i < 6; i++) {
            ctx.beginPath()
            ctx.moveTo(620 + i * 90, 0)
            ctx.lineTo(670 + i * 90, 0)
            ctx.lineTo(170 + i * 90, H)
            ctx.lineTo(70 + i * 90, H)
            ctx.closePath()
            ctx.fill()
        }

        // pola hexagon
        ctx.strokeStyle = 'rgba(90,170,255,0.08)'
        ctx.lineWidth = 1.5
        const hr = 26
        const hdx = hr * 1.5
        const hdy = Math.sqrt(3) * hr
        for (let col = -1; col * hdx < W + hr; col++) {
            for (let row = -1; row * hdy < H + hr; row++) {
                const hx = col * hdx
                const hy = row * hdy + (col % 2 ? hdy / 2 : 0)
                hexPath(ctx, hx, hy, hr - 2)
                ctx.stroke()
            }
        }

        // vignette
        const vg = ctx.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 650)
        vg.addColorStop(0, 'rgba(0,0,0,0)')
        vg.addColorStop(1, 'rgba(0,0,0,0.6)')
        ctx.fillStyle = vg
        ctx.fillRect(0, 0, W, H)

        // ── frame utama ──
        const FX = 40, FY = 40, FW = 920, FH = 440, FC = 36

        ctx.save()
        ctx.shadowColor = 'rgba(0,0,0,0.7)'
        ctx.shadowBlur = 36
        ctx.shadowOffsetY = 14
        chamfer(ctx, FX, FY, FW, FH, FC)
        const fill = ctx.createLinearGradient(0, FY, 0, FY + FH)
        fill.addColorStop(0, 'rgba(12,26,60,0.95)')
        fill.addColorStop(1, 'rgba(5,12,32,0.96)')
        ctx.fillStyle = fill
        ctx.fill()
        ctx.restore()

        ctx.save()
        chamfer(ctx, FX, FY, FW, FH, FC)
        ctx.clip()

        // band header
        const hb = ctx.createLinearGradient(FX, 0, FX + FW, 0)
        hb.addColorStop(0, 'rgba(40,100,210,0.55)')
        hb.addColorStop(1, 'rgba(10,25,60,0.05)')
        ctx.fillStyle = hb
        ctx.fillRect(FX, FY, FW, 82)

        // band bawah
        ctx.fillStyle = 'rgba(2,6,20,0.55)'
        ctx.fillRect(FX, 398, FW, FY + FH - 398)

        // garis emas header
        const hl = ctx.createLinearGradient(FX, 0, FX + FW, 0)
        hl.addColorStop(0, 'rgba(244,207,106,0)')
        hl.addColorStop(0.2, 'rgba(244,207,106,1)')
        hl.addColorStop(0.8, 'rgba(244,207,106,1)')
        hl.addColorStop(1, 'rgba(244,207,106,0)')
        ctx.fillStyle = hl
        ctx.fillRect(FX, 120, FW, 2)
        ctx.fillRect(FX, 398, FW, 2)
        ctx.restore()

        // border emas ganda
        chamfer(ctx, FX, FY, FW, FH, FC)
        ctx.lineWidth = 5
        ctx.strokeStyle = gold(ctx, FX, FY, FX + FW, FY + FH)
        ctx.stroke()

        chamfer(ctx, FX + 12, FY + 12, FW - 24, FH - 24, FC - 8)
        ctx.lineWidth = 1.5
        ctx.strokeStyle = 'rgba(240,200,110,0.55)'
        ctx.stroke()

        // ornamen berlian di tengah sisi atas & bawah
        ctx.fillStyle = gold(ctx, 0, 0, 0, 30)
        diamond(ctx, W / 2, FY, 12)
        diamond(ctx, W / 2, FY + FH, 12)
        ctx.fillStyle = '#7fd4ff'
        diamond(ctx, W / 2, FY, 5)
        diamond(ctx, W / 2, FY + FH, 5)

        // ── header: lambang + judul ──
        const CX = 112, CY = 81
        hexPath(ctx, CX, CY, 38, Math.PI / 6)
        const cg = ctx.createLinearGradient(0, CY - 38, 0, CY + 38)
        cg.addColorStop(0, '#16336e')
        cg.addColorStop(1, '#081633')
        ctx.fillStyle = cg
        ctx.fill()
        ctx.lineWidth = 4
        ctx.strokeStyle = gold(ctx, CX - 38, CY - 38, CX + 38, CY + 38)
        ctx.stroke()
        hexPath(ctx, CX, CY, 31, Math.PI / 6)
        ctx.lineWidth = 1.5
        ctx.strokeStyle = 'rgba(110,210,255,0.8)'
        ctx.stroke()
        sword(ctx, CX, CY - 2, 52, -0.75)
        sword(ctx, CX, CY - 2, 52, 0.75)

        ctx.font = 'bold 36px sans-serif'
        ctx.fillStyle = gold(ctx, 0, 52, 0, 90)
        spacedText(ctx, 'CUSTOM ROOM', 170, 69, 6)

        ctx.font = 'bold 15px sans-serif'
        ctx.fillStyle = '#8fc8ff'
        spacedText(ctx, 'MOBILE LEGENDS : BANG BANG', 172, 101, 3)

        // tag kanan
        chamfer(ctx, 740, 62, 190, 40, 11)
        ctx.fillStyle = 'rgba(60,200,255,0.16)'
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = '#5fd0ff'
        ctx.stroke()
        ctx.font = 'bold 21px sans-serif'
        ctx.fillStyle = '#bff0ff'
        centeredSpaced(ctx, 'ID ROOM', 835, 83, 4)

        // ── label ROOM ID ──
        ctx.font = 'bold 20px sans-serif'
        ctx.fillStyle = '#f4cf6a'
        centeredSpaced(ctx, 'ROOM ID', W / 2, 156, 8)

        const ll = ctx.createLinearGradient(150, 0, 400, 0)
        ll.addColorStop(0, 'rgba(244,207,106,0)')
        ll.addColorStop(1, 'rgba(244,207,106,1)')
        ctx.fillStyle = ll
        ctx.fillRect(150, 155, 250, 2)
        const lr = ctx.createLinearGradient(600, 0, 850, 0)
        lr.addColorStop(0, 'rgba(244,207,106,1)')
        lr.addColorStop(1, 'rgba(244,207,106,0)')
        ctx.fillStyle = lr
        ctx.fillRect(600, 155, 250, 2)
        ctx.fillStyle = '#f4cf6a'
        diamond(ctx, 410, 156, 5)
        diamond(ctx, 590, 156, 5)

        // ── panel angka ──
        ctx.save()
        chamfer(ctx, 110, 180, 780, 120, 24)
        ctx.fillStyle = 'rgba(2,8,24,0.8)'
        ctx.fill()
        ctx.shadowColor = 'rgba(90,200,255,0.95)'
        ctx.shadowBlur = 22
        ctx.lineWidth = 3
        ctx.strokeStyle = 'rgba(100,210,255,0.95)'
        ctx.stroke()
        ctx.restore()

        chamfer(ctx, 120, 190, 760, 100, 17)
        ctx.lineWidth = 1
        ctx.strokeStyle = 'rgba(240,200,110,0.5)'
        ctx.stroke()

        // angka (miring ala ML, gold metalik + glow)
        const size = fitFont(ctx, id, 700, 108, 'sans-serif')
        ctx.save()
        ctx.translate(W / 2, 242)
        ctx.transform(1, 0, -0.2, 1, 0, 0)
        ctx.textAlign = 'center'
        ctx.shadowColor = 'rgba(255,190,60,0.85)'
        ctx.shadowBlur = 28
        ctx.lineWidth = 6
        ctx.lineJoin = 'round'
        ctx.strokeStyle = 'rgba(70,35,0,0.9)'
        ctx.strokeText(id, 0, 0)
        ctx.shadowBlur = 0
        const ng = ctx.createLinearGradient(0, -size * 0.45, 0, size * 0.45)
        ng.addColorStop(0, '#fffbe0')
        ng.addColorStop(0.45, '#ffd96b')
        ng.addColorStop(0.55, '#e6a928')
        ng.addColorStop(1, '#ffe08a')
        ctx.fillStyle = ng
        ctx.fillText(id, 0, 0)
        ctx.restore()

        // ── password ──
        if (pass) {
            chamfer(ctx, 250, 314, 500, 56, 16)
            ctx.fillStyle = 'rgba(2,8,24,0.75)'
            ctx.fill()
            ctx.lineWidth = 2
            ctx.strokeStyle = gold(ctx, 250, 314, 750, 370)
            ctx.stroke()

            ctx.font = 'bold 17px sans-serif'
            ctx.fillStyle = '#7fd4ff'
            spacedText(ctx, 'PASSWORD', 278, 343, 4)

            ctx.textAlign = 'right'
            fitFont(ctx, pass, 270, 30, 'monospace')
            ctx.save()
            ctx.shadowColor = 'rgba(90,200,255,0.8)'
            ctx.shadowBlur = 12
            ctx.fillStyle = '#ffffff'
            ctx.fillText(pass, 725, 343)
            ctx.restore()
        } else {
            ctx.font = 'bold 20px sans-serif'
            ctx.fillStyle = 'rgba(150,215,255,0.8)'
            centeredSpaced(ctx, 'OPEN ROOM  -  TANPA PASSWORD', W / 2, 344, 3)
        }

        // ── bawah: host, join, grup ──
        // host
        ctx.fillStyle = '#f4cf6a'
        userIcon(ctx, 92, 438, 20)
        ctx.font = 'bold 13px sans-serif'
        ctx.fillStyle = '#7fd4ff'
        spacedText(ctx, 'HOST', 124, 420, 3)
        ctx.font = 'bold 24px sans-serif'
        ctx.fillStyle = '#ffffff'
        ctx.textAlign = 'left'
        ctx.fillText(cut(user, 16), 124, 446)

        // tombol JOIN NOW
        chamfer(ctx, 410, 414, 180, 50, 14)
        ctx.fillStyle = gold(ctx, 410, 414, 410, 464)
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = 'rgba(255,245,200,0.9)'
        ctx.stroke()
        ctx.font = 'bold 22px sans-serif'
        ctx.fillStyle = '#2a1a00'
        centeredSpaced(ctx, 'JOIN NOW', 500, 440, 3)

        // grup
        ctx.textAlign = 'right'
        ctx.font = 'bold 13px sans-serif'
        ctx.fillStyle = '#7fd4ff'
        ctx.fillText('GRUP', 908, 420)
        ctx.font = 'bold 24px sans-serif'
        ctx.fillStyle = '#ffffff'
        const gName = cut(group, 16)
        ctx.fillText(gName, 908, 446)
        const gw = ctx.measureText(gName).width
        ctx.fillStyle = '#f4cf6a'
        groupIcon(ctx, 908 - gw - 32, 442, 17)

        return canvas.toBuffer('image/png')
    } catch (e) {
        console.log('[idr] canvas gagal:', e.message)
        return null
    }
}

// ── HANDLER ─────────────────────────────────────────────────────────────────

async function handler(m, { sock }) {
    const tokens = (m.fullArgs || '').trim().split(/\s+/).filter(Boolean)
    const id = tokens[0] || ''
    const pass = tokens.slice(1).join(' ').slice(0, 24)

    if (!/^\d{4,12}$/.test(id)) {
        return m.reply(
            `🎮 *ɪᴅ ʀᴏᴏᴍ ᴍʟ* ⚔️\n\n` +
            `> いつき～なかの✨ butuh ID Room-nya dulu ya~ 💕\n` +
            `> Format: \`${m.prefix}idr <id room> [password]\`\n` +
            `> Contoh: \`${m.prefix}idr 968859\`\n` +
            `> Pakai password: \`${m.prefix}idr 968859 mabar\``
        )
    }

    try {
        const groupMeta = m.groupMetadata || await sock.groupMetadata(m.chat)
        const participants = groupMeta.participants || []
        const mentions = [...new Set(participants.flatMap(p => [p.id, p.jid].filter(Boolean)))]

        const senderNum = String(m.sender || '').split('@')[0] || 'user'
        const user = clean(m.pushName, senderNum)
        const group = clean(groupMeta.subject, 'Grup')
        const passCard = pass ? clean(pass, '-', '#@!+') : ''

        const body =
            `🎮 *ɪᴅ ʀᴏᴏᴍ ᴍᴏʙɪʟᴇ ʟᴇɢᴇɴᴅs* ⚔️\n\n` +
            `╭┈┈⬡「 🎀 ʀᴏᴏᴍ ᴅᴀʀɪ ᴀɪ 」\n` +
            `┊ 🆔 ɪᴅ ʀᴏᴏᴍ: *${id}*\n` +
            (pass
                ? `┊ 🔑 ᴘᴀssᴡᴏʀᴅ: *${pass}*\n`
                : `┊ 🔓 ᴘᴀssᴡᴏʀᴅ: _tanpa password_\n`) +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `> Ayo gabung mabar, いつき～なかの✨ tungguin di room~ 🌸✨\n` +
            `> Ketuk tombol di bawah buat salin ya~ 💖`

        const mkBtn = (label, value) => ({
            name: 'cta_copy',
            buttonParamsJson: JSON.stringify({
                display_text: label,
                id: crypto.randomBytes(4).toString('hex'),
                copy_code: value
            })
        })

        const buttons = [mkBtn('🆔 Salin ID Room', id)]
        if (pass) {
            buttons.push(mkBtn('🔑 Salin Password', pass))
            buttons.push(mkBtn('📋 Salin Semua', `ID Room: ${id}\nPassword: ${pass}`))
        }

        // header gambar (opsional)
        let header = { title: '', subtitle: '', hasMediaAttachment: false }
        const img = makeCard({ id, pass: passCard, group, user })

        if (img) {
            try {
                const media = await prepareWAMessageMedia(
                    { image: img },
                    { upload: sock.waUploadToServer }
                )
                header = {
                    title: '',
                    subtitle: '',
                    hasMediaAttachment: true,
                    imageMessage: media.imageMessage
                }
            } catch (e) {
                console.log('[idr] upload header gagal:', e.message)
            }
        }

        const msg = generateWAMessageFromContent(
            m.chat,
            {
                viewOnceMessage: {
                    message: {
                        messageContextInfo: {
                            deviceListMetadata: {},
                            deviceListMetadataVersion: 2
                        },
                        interactiveMessage: {
                            header,
                            body: { text: body },
                            footer: { text: '© Itsuki Bot • ketuk tombol untuk copy' },
                            nativeFlowMessage: {
                                buttons,
                                messageParamsJson: ''
                            },
                            contextInfo: {
                                mentionedJid: mentions
                            }
                        }
                    }
                }
            },
            { userJid: sock.user.id, quoted: m }
        )

        await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
    } catch (err) {
        console.log('[idr] interactive gagal, fallback teks:', err.message)

        try {
            const participants = m.groupMetadata?.participants || []
            const mentions = [...new Set(participants.flatMap(p => [p.id, p.jid].filter(Boolean)))]

            await sock.sendMessage(
                m.chat,
                {
                    text:
                        `🎮 *ɪᴅ ʀᴏᴏᴍ ᴍᴏʙɪʟᴇ ʟᴇɢᴇɴᴅs* ⚔️\n\n` +
                        `🆔 ID Room: \`\`\`${id}\`\`\`\n` +
                        (pass ? `🔑 Password: \`\`\`${pass}\`\`\`\n` : '') +
                        `\n> Tekan lama teks di atas buat salin ya~ 💖`,
                    mentions
                },
                { quoted: m }
            )
        } catch (e) {
            await m.reply(`❌ *ERROR*\n\n> ${e.message}`)
        }
    }
}

module.exports = {
    config: pluginConfig,
    handler
}