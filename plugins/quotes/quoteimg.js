import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "quoteimg":
{
  if (!q) return replyV1("Kirim teks quotes-nya dulu ya.\\nContoh: .quoteimg jangan nyerah ya, kamu hebat kok")

  try {
    const { createCanvas, loadImage } = require('@napi-rs/canvas')
    const axios = (axiosModule.default ?? axiosModule)

    const width = 1000
    const height = 500
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    const avatarUrl = await conn.profilePictureUrl(m.sender, 'image')
    const avatarBuffer = (await axios.get(avatarUrl, { responseType: 'arraybuffer' })).data
    const avatarImg = await loadImage(avatarBuffer)

    ctx.drawImage(avatarImg, 60, 130, 240, 240)

    ctx.fillStyle = '#000000'
    ctx.font = '40px sans-serif'

    function wrapText(text, maxWidth) {
      const words = text.split(' ')
      let lines = []
      let line = ''

      for (const word of words) {
        const testLine = line + word + ' '
        const metrics = ctx.measureText(testLine)
        if (metrics.width > maxWidth && line) {
          lines.push(line.trim())
          line = word + ' '
        } else {
          line = testLine
        }
      }
      if (line) lines.push(line.trim())
      return lines
    }

    const maxTextWidth = 600
    const lines = wrapText(q, maxTextWidth)

    let y = 180
    for (const line of lines) {
      ctx.fillText(line, 350, y)
      y += 55
    }

    ctx.fillStyle = '#505050'
    ctx.font = '30px sans-serif'
    ctx.fillText(\`- \${m.pushName || m.sender.split('@')[0]}\`, 350, y + 20)

    const buffer = canvas.toBuffer('image/png')

    await conn.sendMessage(m.chat, {
      image: buffer,
      caption: 'Berikut quotes-nya~'
    }, { quoted: m })

  } catch (err) {
    console.error(err)
    await replyV1('Terjadi kesalahan saat mengambil foto profil atau membuat gambar.')
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:quoteimg",
  commands: ["quoteimg"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
