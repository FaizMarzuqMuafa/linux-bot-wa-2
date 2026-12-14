import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "wantedganteng":
{
    const { createCanvas, loadImage } = require('@napi-rs/canvas')

    let text = args.join(" ")
    if (!text) return replyV1(\`Contoh:\\n\${prefix}wanted XnalzNotDev si paling ganteng+reply foto 😎\`)

    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''

    if (!/image/.test(mime)) {
        return replyV1("📸 Kirim / reply gambar!\\nContoh: .wanted Agus + kirim foto")
    }

    try {
        const width = 1024
        const height = 1400
        const canvas = createCanvas(width, height)
        const ctx = canvas.getContext("2d")

        // background
        ctx.fillStyle = "#f4e7c5"
        ctx.fillRect(0, 0, width, height)

        // border
        ctx.strokeStyle = "#3b2f1c"
        ctx.lineWidth = 20
        ctx.strokeRect(20, 20, width - 40, height - 40)

        // ambil gambar user
        let media = await q.download()
        let img = await loadImage(media)

        // gambar bulat
        let size = 350
        let y = 350

        ctx.save()
        ctx.beginPath()
        ctx.arc(width / 2, y + size / 2, size / 2, 0, Math.PI * 2)
        ctx.clip()
        ctx.drawImage(img, width / 2 - size / 2, y, size, size)
        ctx.restore()

        // judul
        ctx.fillStyle = "#3b2f1c"
        ctx.font = "bold 120px serif"
        ctx.textAlign = "center"
        ctx.fillText("WANTED", width / 2, 150)

        // sub
        ctx.font = "bold 50px serif"
        ctx.fillText("DEAD OR ALIVE", width / 2, 230)

        // nama
        ctx.font = "bold 70px serif"
        ctx.fillText(text, width / 2, 780)

        // 🔥 DESKRIPSI KECIL
        ctx.font = "28px serif"

        function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
            let words = text.split(" ")
            let line = ""

            for (let n = 0; n < words.length; n++) {
                let testLine = line + words[n] + " "
                let testWidth = ctx.measureText(testLine).width

                if (testWidth > maxWidth && n > 0) {
                    ctx.fillText(line, x, y)
                    line = words[n] + " "
                    y += lineHeight
                } else {
                    line = testLine
                }
            }
            ctx.fillText(line, x, y)
        }

        let desc = \`Dicari karena \${text} terlalu mencolok di masyarakat. Terakhir terlihat membuat keributan karena kegantengan yang berlebihan. Jika menemukan orang ini, segera laporkan ke PETUGAS TERDEKAT.\`

        wrapText(ctx, desc, width / 2, 850, 800, 35)

        // bounty
        ctx.font = "bold 60px serif"
        ctx.fillText("$999,999,999", width / 2, 1050)

        // footer
        ctx.font = "30px serif"
        ctx.fillText("XnalzNotDev WANTED SYSTEM", width / 2, 1250)

        const buffer = canvas.toBuffer("image/png")

        await conn.sendMessage(m.chat, {
            image: buffer,
            caption: "💀 Buronan level dewa terdeteksi!"
        }, { quoted: m })

    } catch (e) {
        console.log(e)
        await replyV1("❌ Error membuat poster")
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:wantedganteng",
  commands: ["wantedganteng"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
