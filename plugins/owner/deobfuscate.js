import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "deobfuscate":
{
    let code = text || ''
    if (!code && m.quoted) {
        code =
            m.quoted.text ||
            m.quoted.caption ||
            ''
    }
    code = String(code).trim()
    if (!code) {
        return replyV1(
            \`❌ Kode tidak ditemukan!\\n\\n\` +
            \`Cara penggunaan:\\n\` +
            \`\${prefix}deobf <kode>\\n\\n\` +
            \`Atau reply pesan yang berisi kode lalu ketik:\\n\` +
            \`\${prefix}deobf\`
        )
    }
    const sizeBytes = Buffer.byteLength(code, 'utf8')
    const sizeKB = (sizeBytes / 1024).toFixed(2)
    if (sizeBytes > MAX_DEOBF_SIZE) {
        return replyV1(
            \`❌ Kode terlalu besar!\\n\\n\` +
            \`📦 Ukuran : \${sizeKB} KB\\n\` +
            \`📏 Maksimal : 1 MB\\n\\n\` +
            \`Silakan kirim kode dengan ukuran maksimal 1 MB.\`
        )
    }
    try {
        await replyV1(
            \`⏳ Memproses kode...\\n\\n\` +
            \`📦 Ukuran : \${sizeKB} KB\`
        )
        const result = simpleDeobfuscate(code)
        if (!result) {
            return replyV1(
                \`❌ Gagal memproses kode.\`
            )
        }
        const output = Buffer.from(result, 'utf8')
        await conn.sendMessage(
            m.chat,
            {
                document: output,
                mimetype: 'application/javascript',
                fileName: 'deobfuscated.js',
                caption:
                    \`✅ DEOBFUSCATION SELESAI\\n\\n\` +
                    \`📦 Input : \${sizeKB} KB\\n\` +
                    \`📄 Output : deobfuscated.js\\n\\n\` +
                    \`⚠️ Kode tidak dieksekusi oleh bot.\`
            },
            {
                quoted: qtoko
            }
        )
    } catch (err) {
        console.error('[DEOBF ERROR]', err)
        return replyV1(
            \`❌ Deobfuscation gagal!\\n\\n\` +
            \`Error: \${err.message}\`
        )
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:deobfuscate",
  commands: ["deobfuscate"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
