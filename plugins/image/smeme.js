import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "smeme":
{
    const sharp = (sharpModule.default ?? sharpModule)

    const input = args.join(' ').split('|')
    const topText = (input[0] || '').trim().toUpperCase()
    const bottomText = (input[1] || '').trim().toUpperCase()

    if (!topText || !bottomText) {
        return replyV1(
            \`乂 *SMEME GENERATOR*\\n\\n\` +
            \`Reply gambar dengan perintah:\\n\` +
            \`.smeme TEKS ATAS|TEKS BAWAH\\n\\n\` +
            \`Contoh:\\n\` +
            \`.smeme KETIKA DISURUH UPDATE BOT|MALAH MUNCUL 100 ERROR\`
        )
    }

    const quotedImage = m.quoted &&
        /image/.test(m.quoted.mtype || '')

    const currentImage = /image/.test(mime || '')

    const mediaMessage = quotedImage
        ? m.quoted
        : currentImage
            ? m
            : null

    if (!mediaMessage) {
        return replyV1(
            '❌ Reply gambar atau kirim gambar dengan caption .smeme TEKS ATAS|TEKS BAWAH'
        )
    }

    try {
        await conn.sendMessage(m.chat, {
            react: {
                text: '⏳',
                key: m.key
            }
        })

        const buffer = await mediaMessage.download()

        if (!buffer || !buffer.length) {
            throw new Error('Gambar gagal diunduh')
        }

        const metadata = await sharp(buffer).metadata()
        const width = metadata.width
        const height = metadata.height

        if (!width || !height) {
            throw new Error('Ukuran gambar tidak valid')
        }

        const fontSize = Math.max(
            20,
            Math.min(64, Math.floor(width / 10))
        )

        const strokeWidth = Math.max(2, Math.floor(fontSize / 12))
        const margin = Math.floor(fontSize * 0.65)

        function escapeXml(text) {
            return text
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&apos;')
        }

        function wrapText(text, maxChars) {
            const words = text.split(/\\s+/)
            const lines = []
            let line = ''

            for (const word of words) {
                const test = line ? line + ' ' + word : word

                if (test.length > maxChars && line) {
                    lines.push(line)
                    line = word
                } else {
                    line = test
                }
            }

            if (line) lines.push(line)
            return lines
        }

        const maxChars = Math.max(
            8,
            Math.floor(width / (fontSize * 0.62))
        )

        const topLines = wrapText(topText, maxChars)
        const bottomLines = wrapText(bottomText, maxChars)

        const lineHeight = Math.floor(fontSize * 1.15)

        let svg = \`
        <svg width="\${width}" height="\${height}" xmlns="http://www.w3.org/2000/svg">
            <style>
                .meme {
                    font-family: Impact, "Arial Narrow", sans-serif;
                    font-weight: 900;
                    font-size: \${fontSize}px;
                    text-anchor: middle;
                    fill: white;
                    stroke: black;
                    stroke-width: \${strokeWidth}px;
                    stroke-linejoin: round;
                    paint-order: stroke fill;
                }
            </style>
        \`

        topLines.forEach((line, index) => {
            const y = margin + fontSize + index * lineHeight

            svg += \`
                <text class="meme"
                    x="\${width / 2}"
                    y="\${y}">\${escapeXml(line)}</text>
            \`
        })

        bottomLines.forEach((line, index) => {
            const y =
                height -
                margin -
                (bottomLines.length - 1 - index) * lineHeight

            svg += \`
                <text class="meme"
                    x="\${width / 2}"
                    y="\${y}">\${escapeXml(line)}</text>
            \`
        })
        svg += '</svg>'
        const result = await sharp(buffer)
            .composite([{
                input: Buffer.from(svg),
                top: 0,
                left: 0
            }])
            .jpeg({ quality: 90 })
            .toBuffer()

        await conn.sendMessage(
            m.chat,
            {
                image: result,
                caption: '乂 *X E R Y U U - S M E M E*'
            },
            { quoted: m }
        )

        await conn.sendMessage(m.chat, {
            react: {
                text: '✅',
                key: m.key
            }
        })

    } catch (err) {
        console.error('[SMEME ERROR]', err)

        await conn.sendMessage(m.chat, {
            react: {
                text: '❌',
                key: m.key
            }
        })

        return replyV1(
            '❌ Gagal membuat meme. Periksa gambar dan coba lagi'
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:smeme",
  commands: ["smeme"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
