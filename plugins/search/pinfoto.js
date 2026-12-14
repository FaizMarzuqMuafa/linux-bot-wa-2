import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinfoto":
{
    const input = String(text || '').trim()
    if (command === 'pin' && m.quoted && !input) {
        if (!m.isGroup) return replyV1(mess.group)
        if (!isAdmins && !isCreator) return replyV1(mess.admin)
        if (!isBotAdmins) return replyV1(mess.botAdmin)
        const quotedKey = m.quoted?.key
        if (!quotedKey?.id || !quotedKey?.remoteJid) {
            return replyV1('❌ Pesan yang di-reply tidak memiliki key WhatsApp yang valid. Coba reply pesan langsung lalu kirim .pin.')
        }
        try {
            await conn.sendMessage(m.chat, {
                pin: { type: 1, time: 86400, key: quotedKey }
            }, { quoted: m })
            return replyV1('📌 Pesan berhasil dipin selama 24 jam.')
        } catch (err) {
            console.error('[PIN MESSAGE ERROR]', err?.stack || err)
            const detail = String(err?.message || err || '')
            if (/invalid media type/i.test(detail)) {
                return replyV1('❌ Library WhatsApp menolak format pin pesan (invalid media type). Pastikan dependency Baileys yang terpasang sesuai package.json, lalu restart bot. Pesan belum dipastikan berhasil dipin.')
            }
            return replyV1(\`❌ Gagal pin pesan: \${detail || 'kesalahan tidak diketahui'}\`)
        }
    }
    if (!input) return replyV1(\`📌 *PINTEREST SEARCH*\\n\\nContoh:\\n\${prefix}pin anime 5\\n\${prefix}pin wallpaper 3\\n\\nUntuk pin pesan: reply pesannya lalu ketik \${prefix}pin.\\nJumlah gambar maksimal 10.\`)

    let query = input
    let imgCount = 5
    const lastSpace = input.lastIndexOf(' ')
    if (lastSpace > 0) {
        const lastWord = input.slice(lastSpace + 1).trim()
        if (/^\\d+$/.test(lastWord)) {
            imgCount = Math.max(1, Math.min(10, Number(lastWord)))
            query = input.slice(0, lastSpace).trim()
        }
    }
    if (!query) return replyV1(\`Masukkan kata kunci Pinterest. Contoh: \${prefix}pin anime 5\`)

    await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {})
    await replyV1(\`🔎 Sedang mencari Pinterest: *\${query}* ...\`)
    try {
        const results = (await pinterestSearch(query)).map(item => ({
            image: item?.images_url,
            title: String(item?.grid_title || query).slice(0, 120),
            source: item?.pin || item?.link || ''
        })).filter(item => typeof item.image === 'string' && /^https:\\/\\//i.test(item.image));
        if (!results.length) return replyV1(\`❌ Pencarian Pinterest belum mengembalikan hasil valid untuk *\${query}*. Pinterest atau provider cadangan mungkin sedang membatasi permintaan. Coba lagi setelah jeda dan periksa log [PINTEREST SEARCH] di console.\`)
        const count = Math.min(imgCount, results.length, 10)
        const selectedResults = results.slice(0, count)
        let sent = 0
        let usedCarousel = false
        if (selectedResults.length >= 2) {
            try {
                sent = await sendPinterestCarousel(conn, m, selectedResults, query, count)
                usedCarousel = sent >= 2
            } catch (carouselError) {
                console.warn('[PINTEREST CAROUSEL FALLBACK]', carouselError?.message || carouselError)
                sent = await sendPinterestSearchFallback(conn, m, selectedResults, query, count)
            }
        } else {
            sent = await sendPinterestSearchFallback(conn, m, selectedResults, query, count)
        }
        if (!sent) return replyV1('❌ Gambar ditemukan, tetapi WhatsApp gagal mengirim hasilnya. Coba lagi nanti.')
        if (!usedCarousel && selectedResults.length >= 2) {
            await replyV1('ℹ️ Library WhatsApp tidak berhasil mengirim format carousel pada percobaan ini; hasil dikirim sebagai foto terpisah.')
        }
        return replyV1(\`✅ Berhasil mengirim \${sent} gambar Pinterest\${usedCarousel ? ' dalam carousel geser' : ''}.\`)
    } catch (err) {
        console.error('[PINTEREST ERROR]', err?.stack || err)
        return replyV1('❌ Pencarian Pinterest gagal. Layanan mungkin membatasi permintaan; coba lagi nanti.')
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pinfoto",
  commands: ["pinfoto"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
