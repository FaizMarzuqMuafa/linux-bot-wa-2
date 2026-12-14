import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakelobby":
{
    const q = m.quoted ? m.quoted : m
    const mime = String((q.msg || q).mimetype || '')
    if (!/^image\\//i.test(mime)) return replyV1(\`🎮 *FAKE ML LOBBY MOCKUP*\\n\\nReply sebuah foto lalu gunakan:\\n\${prefix}fakeml nickname\\n\\nContoh: \${prefix}fakeml Xnalz\`)
    const nickname = String(text || '').trim().slice(0, 20) || 'Xeryuu'
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const inputBuffer = await q.download()
        const result = await xeryuuV18Features.createFakeML(inputBuffer, nickname)
        await conn.sendMessage(m.chat, {
            image: result.buffer,
            caption: \`🎮 *MOBILE LEGENDS LOBBY — MOCKUP*\\n👤 Nickname: \${result.name}\\n\\n_Label SIMULASI/FAN-MADE ditambahkan pada gambar._\`
        }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[FAKEML ERROR]', error?.stack || error)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
        return replyV1(\`❌ FakeML gagal: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fakelobby",
  commands: ["fakelobby"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
