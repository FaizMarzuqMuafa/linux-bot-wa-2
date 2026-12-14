import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `const fb = async (urlFesnuk) => {
    if (typeof urlFesnuk !== "string") throw Error(\`mana url nya\`)
    const r = await fetch("https://fdown.net/download.php", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ URLz: urlFesnuk })
    })
    if (!r.ok) {
        const txt = await r.text()
        throw Error(\`\${r.status} \${r.statusText} \${(txt || \`(respond body kosong)\`).substring(0, 100)}\`)
    }
    const html = await r.text()
    const hd = html.match(/id="hdlink" href="(.+?)" download/)?.[1]?.replaceAll("&amp;", "&")
    const sd = html.match(/id="sdlink" href="(.+?)" download/)?.[1]?.replaceAll("&amp;", "&")
    if (!hd && !sd) throw Error(\`tidak ada video yang bisa di download\`)
    return { hd, sd }
}
 switch (String(command || '').toLowerCase()) {
case "fb":
{
    const facebookInput = String(text || '').trim().split(/\\s+/)[0] || '';
    if (!facebookInput) return replyV1("Masukkan link Facebook!");
    let validFacebookUrl;
    try {
        validFacebookUrl = new URL(/^https?:\\/\\//i.test(facebookInput) ? facebookInput : \`https://\${facebookInput}\`);
        const facebookHost = validFacebookUrl.hostname.toLowerCase().replace(/^www\\./, '');
        if (!['facebook.com', 'fb.watch', 'fb.com'].some(host => facebookHost === host || facebookHost.endsWith(\`.\${host}\`))) {
            return replyV1('❌ Link harus berasal dari Facebook atau fb.watch.');
        }
        validFacebookUrl.hash = '';
    } catch {
        return replyV1('❌ URL Facebook tidak valid.');
    }
    const facebookUrl = validFacebookUrl.toString();

    try {
        const scraprResult = await extractScrapr(facebookUrl, 'facebook');
        await sendScraprToWhatsApp(conn, m, scraprResult);
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
        return;
    } catch (scraprError) {
        console.warn('[SCRAPR FACEBOOK FALLBACK]', scraprError?.message || scraprError);
    }

    const axios = (axiosModule.default ?? axiosModule)
    const cheerio = (cheerioModule.default ?? cheerioModule)

    try {
        await conn.sendMessage(m.chat, { text: "⏳ Mengambil video dari Facebook..." }, { quoted: m })

        const response = await axios.get("https://fdownloader.net/id", {
            timeout: 15000,
            maxContentLength: 5 * 1024 * 1024,
            headers: {
                "User-Agent": "Mozilla/5.0",
                "Accept": "text/html,application/xhtml+xml"
            }
        })

        const html = response.data
        const exMatch = html.match(/k_exp ?= ?"(\\d+)"/i)
        const toMatch = html.match(/k_token ?= ?"([a-f0-9]+)"/i)

        const ex = exMatch ? exMatch[1] : null
        const to = toMatch ? toMatch[1] : null

        if (!ex || !to) return replyV1("❌ Gagal ambil token")

        const search = await axios.post(
            "https://v3.fdownloader.net/api/ajaxSearch?lang=id",
            new URLSearchParams({
                k_exp: ex,
                k_token: to,
                q: facebookUrl,
                lang: "id",
                web: "fdownloader.net",
                v: "v2",
                w: ""
            }),
            {
                headers: {
                    "User-Agent": "Mozilla/5.0",
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                    origin: "https://fdownloader.net",
                    referer: "https://fdownloader.net/id"
                },
                timeout: 20000,
                maxContentLength: 5 * 1024 * 1024
            }
        )

        const data = search.data
        if (data.status !== "ok") return replyV1("❌ Gagal mengambil video")

        const $ = cheerio.load(data.data)

        let videos = []
        $("#fbdownloader .tab__content").eq(0).find("tr").each((i, el) => {
            let quality = $(el).find(".video-quality").text().trim()
            let url = $(el).find("a").attr("href") || $(el).find("button").attr("data-videourl")
            if (url && url !== "#note_convert") {
                videos.push({ quality, url })
            }
        })

        if (!videos.length) return replyV1("❌ Video tidak ditemukan")

        let video = videos[0]

        await conn.sendMessage(m.chat, {
            video: { url: video.url },
            caption: \`🎬 Facebook Downloader\\n\\n📊 Kualitas: \${video.quality}\`
        }, { quoted: m })

    } catch (e) {
        console.error(e)
        await replyV1("❌ Error FDownloader (kemungkinan kena limit / proteksi)")
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:fb",
  commands: ["fb"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
