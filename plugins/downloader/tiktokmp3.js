import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktokmp3":
{
    try {
        if (!text) return replyV1(\`*Contoh: \${prefix + command} https://vt.tiktok.com/...*\`);

        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

        let res = await fetch('https://ttsave.app/download', {
            method: 'POST',
            headers: {
                'Accept': 'application/json, text/plain, */*',
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            },
            body: JSON.stringify({
                query: text,
                language_id: '2'
            })
        });

        let html = await res.text();

        let regex = /href="(https:\\/\\/v16-ies-music\\.tiktokcdn\\.com\\/[^"]+)"/g;
        let audioUrl;
        let match;

        while ((match = regex.exec(html)) !== null) {
            if (match[1].includes('mime_type=audio')) {
                audioUrl = match[1];
                break;
            }
        }

        if (!audioUrl) {
            return replyV1('🍂 *Audio TikTok tidak ditemukan*');
        }

        try {
            const ttInfo = await tiktok2x(String(args[0] || text || '').trim());
            if (ttInfo && !ttInfo.error) {
                await conn.sendMessage(m.chat, { text: formatTikTokInfo(ttInfo, 'TIKTOK - AUDIO') }, { quoted: m });
            }
        } catch {}

        await conn.sendMessage(
            m.chat,
            {
                audio: { url: audioUrl },
                mimetype: 'audio/mpeg'
            },
            { quoted: m }
        );

    } catch (e) {
        await replyV1(\`🍂 *Terjadi kesalahan*\\n\${e.message}\`);
    } finally {
        await conn.sendMessage(m.chat, { react: { text: '', key: m.key } });
    }
}
;
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktokmp3",
  commands: ["tiktokmp3"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
