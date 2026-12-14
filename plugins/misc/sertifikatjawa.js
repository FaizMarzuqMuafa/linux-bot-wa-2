import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sertifikatjawa":
{
    const { createCanvas } = require('@napi-rs/canvas')

    const input = args.join(" ")
    const [nama, judul] = input.split("|").map(s => s.trim())

    if (!nama || !judul) {
        return replyV1(\`Contoh:\\n\${prefix}stfjawa XnalzNotDev|Orang Paling Ganteng Se-Jawa\`)
    }

    try {
        const width = 1400
        const height = 900
        const canvas = createCanvas(width, height)
        const ctx = canvas.getContext('2d')

        // 🟤 background coklat elegan (tema jawa)
        const gradient = ctx.createLinearGradient(0, 0, width, height)
        gradient.addColorStop(0, "#3e2723")
        gradient.addColorStop(1, "#6d4c41")
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, width, height)

        // 🟡 border emas
        ctx.strokeStyle = "#FFD700"
        ctx.lineWidth = 20
        ctx.strokeRect(30, 30, width - 60, height - 60)

        // 🟡 inner border
        ctx.lineWidth = 5
        ctx.strokeRect(60, 60, width - 120, height - 120)

        // 🏵️ judul utama
        ctx.fillStyle = "#FFD700"
        ctx.font = "bold 65px serif"
        ctx.textAlign = "center"
        ctx.fillText("SERTIFIKAT PANGHARGAAN", width / 2, 180)

        // 🏵️ subjudul jawa
        ctx.font = "40px serif"
        ctx.fillText("Minangka Wujud Apresiasi", width / 2, 250)

        // 👤 nama penerima
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "bold 60px serif"
        ctx.fillText(nama, width / 2, 450)

        // 🎖️ deskripsi penghargaan
        ctx.font = "45px serif"
        ctx.fillStyle = "#FFE4B5"
        ctx.fillText(judul, width / 2, 550)

        // ✨ tagline jawa
        ctx.font = "30px serif"
        ctx.fillStyle = "#DDD"
        ctx.fillText("Mugi tansah pinaringan kabegjan lan kasuksesan", width / 2, 650)

        // 📅 tanggal
        ctx.font = "28px serif"
        ctx.fillText(new Date().toLocaleDateString("id-ID"), width / 2, 750)

        // 🖼️ convert ke buffer
        const buffer = canvas.toBuffer("image/png")

        // 📤 kirim
        await conn.sendMessage(m.chat, {
            image: buffer,
            caption: \`🎉 Sertifikat Jawa untuk *\${nama}* \\n\\n> 𝐬𝐜𝐫𝐢𝐩𝐭 𝐛𝐲 𝐱𝐧𝐚𝐥𝐳𝐧𝐨𝐭𝐝𝐞𝐯\`
        }, { quoted: m })

    } catch (e) {
        console.error("ERROR stfjawa:", e)
        await replyV1("❌ Gagal membuat sertifikat jawa")
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sertifikatjawa",
  commands: ["sertifikatjawa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
