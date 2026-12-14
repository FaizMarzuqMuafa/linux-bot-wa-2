import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinterestdl":
{
    const input = String(text || '').trim()
    if (!input) return replyV1(
        \`📌 PINTEREST DOWNLOADER\\n\\n\` +
        \`Kirim kata kunci atau tautan pin publik.\\n\\n\` +
        \`Contoh query: \${prefix + command} wallpaper anime\\n\` +
        \`Contoh link: \${prefix + command} https://pin.it/xxxxx\`
    )

    const isUrlLike = /^(?:https?:\\/\\/|www\\.|pin\\.it\\/|(?:[a-z0-9-]+\\.)?pinterest\\.)/i.test(input)
    if (isUrlLike) {
        let url
        try {
            url = new URL(/^https?:\\/\\//i.test(input) ? input : \`https://\${input}\`)
        } catch {
            return replyV1('❌ Format tautan Pinterest tidak valid.')
        }
        const host = url.hostname.toLowerCase().replace(/^www\\./, '')
        const validHost = host === 'pin.it' || host.endsWith('.pin.it') ||
            host === 'pinterest.com' || host.endsWith('.pinterest.com') ||
            /^pinterest\\.[a-z]{2,3}$/i.test(host) || /^pinterest\\.co\\.[a-z]{2}$/i.test(host)
        if (!['http:', 'https:'].includes(url.protocol) || !validHost) {
            return replyV1('❌ Tautan harus berasal dari Pinterest atau pin.it.')
        }
        url.hash = ''
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        try {
            try {
                const result = await extractScrapr(url.toString(), 'pinterest')
                await sendScraprToWhatsApp(conn, m, result)
                return
            } catch (scraprError) {
                console.warn('[PINDL SCRAPR FALLBACK]', scraprError?.message || scraprError)
            }

            const response = await axios.get(\`https://api.nekolabs.web.id/downloader/pinterest?url=\${encodeURIComponent(url.toString())}\`, {
                timeout: 25000, maxContentLength: 8 * 1024 * 1024,
                headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' }
            })
            const findMedia = (value, out = [], depth = 0) => {
                if (depth > 8 || value == null) return out
                if (typeof value === 'string') {
                    if (/^https?:\\/\\//i.test(value) && /\\.(?:jpe?g|png|webp|gif|mp4)(?:[?#]|$)/i.test(value)) out.push(value)
                    return out
                }
                if (Array.isArray(value)) { for (const entry of value) findMedia(entry, out, depth + 1); return out }
                if (typeof value === 'object') {
                    for (const [key, entry] of Object.entries(value)) {
                        if (['url', 'media', 'download', 'src', 'image', 'video'].includes(key.toLowerCase())) findMedia(entry, out, depth + 1)
                        else if (entry && typeof entry === 'object') findMedia(entry, out, depth + 1)
                    }
                }
                return out
            }
            const media = [...new Set(findMedia(response.data))].slice(0, 5)
            if (!media.length) throw new Error('Provider tidak memberikan URL media yang dapat dikenali.')
            let sent = 0
            for (const mediaUrl of media) {
                try {
                    if (/\\.mp4(?:[?#]|$)/i.test(mediaUrl)) {
                        await conn.sendMessage(m.chat, { video: { url: mediaUrl }, mimetype: 'video/mp4', caption: \`📌 Pinterest downloader\\nSumber: \${url.toString()}\` }, { quoted: m })
                    } else {
                        await conn.sendMessage(m.chat, { image: { url: mediaUrl }, caption: \`📌 Pinterest downloader\\nSumber: \${url.toString()}\` }, { quoted: m })
                    }
                    sent++
                } catch (sendError) {
                    console.warn('[PINDL SEND MEDIA]', sendError?.message || sendError)
                }
            }
            if (!sent) throw new Error('Media ditemukan, tetapi WhatsApp gagal mengirimnya.')
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
            return
        } catch (error) {
            console.error('[PINDL URL]', error?.response?.status || error?.message || error)
            return replyV1(\`❌ Pinterest downloader gagal: \${String(error?.response?.status || error?.message || 'Provider tidak tersedia').slice(0, 180)}\`)
        }
    }

    const query = input.slice(0, 160)
    await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {})
    try {
        const results = (await pinterestSearch(query)).map(item => ({
            image: item?.images_url,
            title: String(item?.grid_title || query).slice(0, 120),
            source: item?.pin || item?.link || ''
        })).filter(item => typeof item.image === 'string' && /^https:\\/\\//i.test(item.image))
        if (!results.length) return replyV1(\`❌ Tidak ada hasil Pinterest yang tersedia untuk “\${query}”. Pinterest/provider mungkin sedang membatasi permintaan atau tidak memiliki hasil. Coba lagi setelah jeda.\`)
        const selectedResults = results.slice(0, 5)
        let sent = 0
        let usedCarousel = false
        if (selectedResults.length >= 2) {
            try {
                sent = await sendPinterestCarousel(conn, m, selectedResults, query, 5)
                usedCarousel = sent >= 2
            } catch (carouselError) {
                console.warn('[PINDL CAROUSEL FALLBACK]', carouselError?.message || carouselError)
                sent = await sendPinterestSearchFallback(conn, m, selectedResults, query, 5)
            }
        } else {
            sent = await sendPinterestSearchFallback(conn, m, selectedResults, query, 5)
        }
        if (!sent) return replyV1('❌ Hasil ditemukan, tetapi WhatsApp gagal mengirim gambar. Coba lagi nanti.')
        if (!usedCarousel && selectedResults.length >= 2) {
            await replyV1('ℹ️ Library WhatsApp saat ini tidak berhasil mengirim format carousel; hasil dikirim sebagai foto terpisah.')
        }
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
        return
    } catch (error) {
        console.error('[PINDL QUERY]', error?.message || error)
        return replyV1(\`❌ Pinterest query gagal: \${String(error?.message || error).slice(0, 180)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pinterestdl",
  commands: ["pinterestdl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
