import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-sticker2img":
{
    if (!m.quoted) {
        return replyV1(
            \`❌ Reply sticker yang ingin diubah menjadi foto.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}toimg\`
        )
    }
    try {
        const mime =
            m.quoted.mimetype ||
            m.quoted.msg?.mimetype ||
            ""
        if (!/^image\\/webp$/i.test(mime)) {
            return replyV1(
                \`❌ Yang kamu reply bukan sticker.\\n\\n\` +
                \`Reply sticker lalu gunakan:\\n\` +
                \`\${prefix}toimg\`
            )
        }
        await replyV1("⏳ Mengubah sticker menjadi foto...")
        const media = await m.quoted.download()
        if (!media) {
            return replyV1("❌ Gagal mengunduh sticker.")
        }
        await conn.sendMessage(
            m.chat,
            {
                image: media,
                caption: "✅ Sticker berhasil diubah menjadi foto."
            },
            {
                quoted: m
            }
        )
    } catch (err) {
        console.error("[TOIMG ERROR]", err)
        return replyV1(
            \`❌ Gagal mengubah sticker menjadi foto.\\n\\n\` +
            \`Error: \${err?.message || err}\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sticker2img",
  commands: ["legacy-sticker2img"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
