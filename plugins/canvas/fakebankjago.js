const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')

const bgUrl = 'https://raw.githubusercontent.com/uploader762/dat2/main/uploads/52e39f-1773064858080.jpg'
const fontUrl = 'https://raw.githubusercontent.com/uploader762/dat2/main/uploads/49bbd8-1773045557233.otf'
const font2Url = 'https://raw.githubusercontent.com/uploader762/dat1/main/uploads/203827-1773063086445.ttf'

let fontsReady = false
let bgCache = null

async function getBuffer(url) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Gagal unduh asset (${res.status})`)
    return Buffer.from(await res.arrayBuffer())
}

async function loadAssets() {
    if (!fontsReady) {
        GlobalFonts.register(await getBuffer(fontUrl), 'CustomFont')
        GlobalFonts.register(await getBuffer(font2Url), 'GreetingFont')
        fontsReady = true
    }
    if (!bgCache) bgCache = await loadImage(await getBuffer(bgUrl))
    return bgCache
}

async function generateImage(saldo, greet) {
    const bg = await loadAssets()

    const canvas = createCanvas(bg.width, bg.height)
    const ctx = canvas.getContext('2d')

    ctx.drawImage(bg, 0, 0, bg.width, bg.height)

    const baseX = 2470
    const baseY = 894

    ctx.font = '125px CustomFont'
    ctx.fillStyle = 'black'

    const numberWidth = ctx.measureText(saldo).width
    const numberX = baseX - numberWidth
    ctx.fillText(saldo, numberX, baseY)

    const rpText = 'Rp'
    const rpWidth = ctx.measureText(rpText).width
    ctx.fillText(rpText, numberX - rpWidth - 4, baseY)

    ctx.font = '93px GreetingFont'
    ctx.fillStyle = 'gray'
    ctx.fillText(greet, 98, 86)

    return canvas.toBuffer('image/png')
}

const pluginConfig = {
    name: 'fakebankjago',
    alias: ['fakebankjago'],
    category: 'canvas',
    description: 'Membuat gambar saldo Bank Jago palsu',
    usage: '.fakebankjago <nama>,<nominal>',
    example: '.fakebankjago Sea,10000',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const [nama, nominal] = (m.text || '').split(',').map(s => s?.trim())

    if (!nama || !nominal) {
        return m.reply(`*FAKE BANK*\n\n> Masukkan nama dan nominal\n\n\`Contoh: ${m.prefix}fakebankjago Sea,10000\``)
    }

    const angka = Number(nominal.replace(/[^0-9]/g, ''))
    if (!angka) return m.reply(`*HARAP MASUKKAN ANGKA*`)

    m.react('🕕')

    try {
        const saldo = angka.toLocaleString('id-ID')

        const hour = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false })
        const h = Number(hour) % 24
        let waktu = 'Malam'
        if (h >= 4 && h < 11) waktu = 'Pagi'
        else if (h >= 11 && h < 15) waktu = 'Siang'
        else if (h >= 15 && h < 18) waktu = 'Sore'

        const fake = await generateImage(saldo, `Selamat ${waktu}, ${nama}`)

        await sock.sendMedia(m.chat, fake, null, m, {
            type: 'image'
        })

        m.react('✅')
    } catch (error) {
        console.error(error)
        m.react('❌')
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}