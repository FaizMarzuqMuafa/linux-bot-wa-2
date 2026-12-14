import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "luma":
{;

    const quotedMsg = m.quoted ? m.quoted : m;
    const mime = (quotedMsg.msg || quotedMsg).mimetype || '';

    if (!/image/.test(mime)) {
        return replyV1('📸 Kirim atau Reply gambar untuk menggunakan fitur ini!');
    }

    await replyV1('⏳ Upload & Generating Video...');

    let mediaPath;
    let result;
    try {
        mediaPath = await conn.downloadAndSaveMediaMessage(quotedMsg);
        const buffer = fs.readFileSync(mediaPath);

        let lastProgressNoticeAt = 0;
        result = await Luma(buffer, (prog) => {
            const now = Date.now();
            if (now - lastProgressNoticeAt < 5000) return;
            lastProgressNoticeAt = now;
            void replyV1Safe(\`⚙️ \${prog}\`);
        });

        await conn.sendMessage(m.chat, {
            video: fs.readFileSync(result.file),
            caption: \`🎬 Video berhasil dibuat!\\n✨ Powered by LumaAI\`
        }, { quoted: qtoko });

    } catch (err) {
        console.error(err);
        await replyV1(\`❌ Error proses: \${err?.message || err}\`);
    }

    if (mediaPath && fs.existsSync(mediaPath)) {
        try { fs.unlinkSync(mediaPath); } catch (cleanupError) { console.warn('[LUMA CLEANUP]', cleanupError?.message || cleanupError); }
    }
    if (result?.file && fs.existsSync(result.file)) {
        try { fs.unlinkSync(result.file); } catch (cleanupError) { console.warn('[LUMA CLEANUP]', cleanupError?.message || cleanupError); }
    }

}
break;
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:luma",
  commands: ["luma"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
