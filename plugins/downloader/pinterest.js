import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinterest":
{
    if (!text) {
        return replyV1(
            \`❌ Masukkan link Pinterest.\\n\\n\` +
            \`Contoh:\\n\` +
            \`\${prefix}pinterest https://pin.it/xxxxx\`
        )
    }

    try {
        const axios = (axiosModule.default ?? axiosModule)
        const rawPinterestInput = String(text || '').trim().split(/\\s+/)[0] || '';
        const parsedPinterestUrl = new URL(/^https?:\\/\\//i.test(rawPinterestInput) ? rawPinterestInput : \`https://\${rawPinterestInput}\`);
        const pinterestHost = parsedPinterestUrl.hostname.toLowerCase().replace(/^www\\./, '');
        const validPinterestHost = pinterestHost === 'pin.it' || pinterestHost.endsWith('.pin.it') ||
            pinterestHost === 'pinterest.com' || pinterestHost.endsWith('.pinterest.com') ||
            /^pinterest\\.[a-z]{2,3}$/i.test(pinterestHost) || /^pinterest\\.co\\.[a-z]{2}$/i.test(pinterestHost);
        if (!['http:', 'https:'].includes(parsedPinterestUrl.protocol) || !validPinterestHost) {
            return replyV1('❌ Link tersebut bukan link Pinterest yang valid.')
        }
        parsedPinterestUrl.hash = '';
        const url = parsedPinterestUrl.toString();

        await replyV1('⏳ Mengambil media Pinterest...')

        try {
            const scraprResult = await extractScrapr(url, 'pinterest');
            await sendScraprToWhatsApp(conn, m, scraprResult);
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
            return;
        } catch (scraprError) {
            console.warn('[SCRAPR PINTEREST FALLBACK]', scraprError?.message || scraprError);
        }

        const api =
            \`https://api.nekolabs.web.id/downloader/pinterest?url=\${encodeURIComponent(url)}\`

        const response = await axios.get(api, {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        })

        const data = response.data

        console.log(
            '[PINTEREST RESPONSE]',
            JSON.stringify(data, null, 2)
        )

        function findMediaUrls(value, out = [], depth = 0) {
            if (value == null || depth > 8 || out.length >= 20) return out
            if (typeof value === 'string') {
                if (!/^https:\\/\\//i.test(value)) return out
                try {
                    const parsed = new URL(value)
                    const host = parsed.hostname.toLowerCase()
                    const isPinterestCdn = /(?:^|\\.)pinimg\\.com$/.test(host)
                    const hasMediaExtension = /\\.(?:jpe?g|png|webp|gif|avif|mp4|m4v|mov|webm|mkv)(?:[?#]|$)/i.test(value)
                    if (isPinterestCdn || hasMediaExtension) out.push(value)
                } catch {}
                return out
            }
            if (Array.isArray(value)) {
                for (const entry of value) findMediaUrls(entry, out, depth + 1)
                return out
            }
            if (typeof value === 'object') {
                const priorityKeys = ['downloadUrl', 'download_url', 'mediaUrl', 'media_url', 'download', 'video', 'image', 'url', 'src', 'original', 'originalUrl', 'hd']
                for (const key of priorityKeys) {
                    if (value[key] != null) findMediaUrls(value[key], out, depth + 1)
                }
                for (const [key, entry] of Object.entries(value)) {
                    if (!priorityKeys.includes(key) && entry && typeof entry === 'object') findMediaUrls(entry, out, depth + 1)
                }
            }
            return out
        }

        const mediaCandidates = [...new Set(findMediaUrls(data))]
        const mediaUrl = mediaCandidates.find(url => /\\.(?:mp4|m4v|mov|webm|mkv)(?:[?#]|$)/i.test(url)) || mediaCandidates[0] || null

        console.log(
            '[PINTEREST MEDIA URL]',
            mediaUrl
        )

        if (!mediaUrl || typeof mediaUrl !== 'string') {
            return replyV1(
                \`❌ Gagal mendapatkan URL media Pinterest.\\n\\n\` +
                \`Response API tidak memiliki URL media yang valid.\`
            )
        }

        const isVideo =
            /\\.(mp4|m4v|mov|webm|mkv)(\\?.*)?$/i.test(mediaUrl) ||
            /video/i.test(mediaUrl)
        if (isVideo) {
            await conn.sendMessage(
                m.chat,
                {
                    video: {
                        url: mediaUrl
                    },
                    caption:
                        \`📌 *PINTEREST DOWNLOADER*\\n\\n\` +
                        \`✅ Video berhasil diambil.\`
                },
                {
                    quoted: qtoko
                }
            )
        } else {
            await conn.sendMessage(
                m.chat,
                {
                    image: {
                        url: mediaUrl
                    },
                    caption:
                        \`📌 *PINTEREST DOWNLOADER*\\n\\n\` +
                        \`✅ Gambar berhasil diambil.\`
                },
                {
                    quoted: m
                }
            )
        }
    } catch (err) {
        console.error(
            '[PINTEREST ERROR]',
            err
        )
        return replyV1(
            \`❌ Gagal mengunduh Pinterest.\\n\\n\` +
            \`Error: \${err?.message || err}\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pinterest",
  commands: ["pinterest"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
