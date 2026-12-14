import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bratgambar2":
{
    if (!text?.trim()) {
        return replyV1([
            '*BRAT GAMBAR — FORMAT*',
            \`\${prefix + command} teks | warna teks | warna latar\`,
            \`Contoh: \${prefix + command} Halo dunia | #000000 | #FFFFFF\`,
            '',
            'Warna dapat menggunakan nama warna atau format HEX, misalnya #FF0000.'
        ].join('\\n'))
    }
    try {
        const [rawText, rawFontColor, rawBgColor] = text.split('|').map(value => value?.trim())
        const buffer = await bratService.createBratImage(rawText || '', {
            fontColor: rawFontColor || '#000000',
            backgroundColor: rawBgColor || '#FFFFFF'
        })
        await conn.sendAsSticker(m.chat, buffer, m, { packname: global.packname, author: global.author })
    } catch (error) {
        console.error('[BRAT ADVANCED]', error?.stack || error)
        await replyV1(\`❌ Gagal membuat stiker brat.\\n\${String(error?.message || error).slice(0, 220)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bratgambar2",
  commands: ["bratgambar2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
