/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const axios = require('axios');
const cheerio = require('cheerio');

async function searchYoutube(query) {
    if (typeof query !== 'string' || !query.trim()) throw new Error('Kata kunci pencarian kosong.');

    const body = {
        context: {
            client: {
                hl: 'id',
                gl: 'ID',
                clientName: 'WEB',
                clientVersion: '2.20250701.09.00'
            }
        },
        params: 'EgIQAQ%3D%3D',
        query
    };

    const res = await axios.post(
        'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
        body,
        {
            timeout: 20000,
            headers: {
                'Content-Type': 'application/json',
                'Accept-Encoding': 'gzip, deflate, br'
            }
        }
    );

    const json = res.data;
    const kontenAwal = json && json.contents && json.contents.twoColumnSearchResultsRenderer &&
        json.contents.twoColumnSearchResultsRenderer.primaryContents &&
        json.contents.twoColumnSearchResultsRenderer.primaryContents.sectionListRenderer &&
        json.contents.twoColumnSearchResultsRenderer.primaryContents.sectionListRenderer.contents;

    const daftarMentah = (kontenAwal && kontenAwal[0] && kontenAwal[0].itemSectionRenderer &&
        kontenAwal[0].itemSectionRenderer.contents) || [];

    const result = daftarMentah
        .filter((v) => v && v.videoRenderer && v.videoRenderer.lengthText && v.videoRenderer.lengthText.simpleText)
        .map((v) => {
            const vr = v.videoRenderer;
            const videoId = vr.videoId;
            const thumbs = (vr.thumbnail && vr.thumbnail.thumbnails) || [];
            return {
                videoId,
                title: (vr.title && vr.title.runs && vr.title.runs[0] && vr.title.runs[0].text) || '(tanpa judul)',
                channel: (vr.ownerText && vr.ownerText.runs && vr.ownerText.runs[0] && vr.ownerText.runs[0].text) || '-',
                url: `https://youtu.be/${videoId}`,
                thumbnail: (thumbs[1] && thumbs[1].url) || (thumbs[0] && thumbs[0].url) || null,
                duration: vr.lengthText.simpleText,
                datePassed: (vr.publishedTimeText && vr.publishedTimeText.simpleText) || null,
                views: (vr.shortViewCountText && vr.shortViewCountText.simpleText) || '-'
            };
        });

    if (!result.length) throw new Error(`Tidak ada video ditemukan untuk "${query}".`);
    return result;
}

function convertid(url) {
    const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|embed|watch|shorts)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})(?:[&?]|$)/;
    const match = url.match(regex);
    return match ? match[1] : null;
}

const YT_ANDROID_KEY = 'AIzaSyA8eiZmM1FaDVjRy-df2KTyQ_vz_yYM39w';

async function ambilFormatAndroid(youtube_id) {
    const res = await axios.post(
        `https://www.youtube.com/youtubei/v1/player?key=${YT_ANDROID_KEY}&prettyPrint=false`,
        {
            videoId: youtube_id,
            context: {
                client: {
                    clientName: 'ANDROID',
                    clientVersion: '19.09.37',
                    androidSdkVersion: 30,
                    hl: 'en',
                    gl: 'US'
                }
            },
            contentCheckOk: true,
            racyCheckOk: true
        },
        {
            timeout: 20000,
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip'
            }
        }
    );

    const data = res.data;
    const status = data && data.playabilityStatus && data.playabilityStatus.status;
    if (status !== 'OK') {
        const alasan = (data && data.playabilityStatus && data.playabilityStatus.reason) || `status: ${status || 'tidak diketahui'}`;
        throw new Error(`Video tidak bisa diputar (${alasan}).`);
    }

    const formats = (data.streamingData && data.streamingData.formats) || [];
    const siapPakai = formats.filter((f) => f && typeof f.url === 'string' && /^video\/mp4/.test(f.mimeType || ''));
    if (!siapPakai.length) throw new Error('Tidak ada format mp4 progresif siap-pakai dari client Android.');

    siapPakai.sort((a, b) => (a.height || 0) - (b.height || 0));
    const pilihan = siapPakai[0];

    return {
        title: (data.videoDetails && data.videoDetails.title) || null,
        quality: pilihan.qualityLabel || (pilihan.height ? `${pilihan.height}p` : '-'),
        width: pilihan.width,
        height: pilihan.height,
        fps: pilihan.fps,
        download_url: pilihan.url
    };
}

async function ambilDariYoutubeMp4To(url) {
    const baseUrl = 'https://youtubemp4.to';
    const headersDasar = {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
        'Accept-Language': 'id-ID,id;q=0.9',
        Referer: `${baseUrl}/HAOT/`,
        Origin: baseUrl
    };

    let cookies = '';
    try {
        const cek = await axios.head(`${baseUrl}/HAOT/`, { headers: headersDasar, timeout: 15000 });
        cookies = cek.headers['set-cookie'] ? cek.headers['set-cookie'].join('; ') : '';
    } catch (e) { }

    const { data } = await axios.post(
        `${baseUrl}/download_ajax/`,
        new URLSearchParams({ url }).toString(),
        {
            timeout: 30000,
            headers: {
                ...headersDasar,
                Cookie: cookies,
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'X-Requested-With': 'XMLHttpRequest'
            }
        }
    );

    const $ = cheerio.load((data && data.result) || '');
    const title = $('.meta h2').text().trim() || null;

    const semuaFormat = [];
    $('.results-other table tbody tr').each((unused, el) => {
        const kualitas = $(el).find('td').eq(0).text().trim();
        const link = $(el).find('td a').attr('href') || '';
        if (link) semuaFormat.push({ kualitas, link });
    });

    const formatVideo = semuaFormat
        .filter((f) => !/audio|mp3|kbps|kbit/i.test(f.kualitas))
        .map((f) => ({ ...f, angka: parseInt((f.kualitas.match(/\d+/) || [])[0] || '0', 10) }))
        .filter((f) => f.angka > 0)
        .sort((a, b) => a.angka - b.angka);

    if (!formatVideo.length) throw new Error('Situs tidak mengembalikan link video mp4 yang bisa dipakai.');

    const pilihan = formatVideo[0];
    return { title, quality: pilihan.kualitas, download_url: pilihan.link };
}

async function ambilDariFlvto(youtube_id, cleanFormat, customQuality) {
    const converter = await axios.post(
        'https://ht.flvto.online/converter',
        { id: youtube_id, fileType: cleanFormat },
        {
            timeout: 45000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0',
                'Content-Type': 'application/json',
                origin: 'https://ht.flvto.online',
                referer: `https://ht.flvto.online/button?url=https://www.youtube.com/watch?v=${youtube_id}&fileType=${cleanFormat}`
            }
        }
    );

    const data = converter.data;
    if (!data || (data.status !== 'ok' && data.status !== 'success')) {
        throw new Error((data && data.msg) || 'Server converter gagal memproses video ini.');
    }

    if (cleanFormat === 'mp3') {
        const targetQuality = customQuality ? String(customQuality).toLowerCase().replace('kbps', '') : '320';
        return {
            status: true,
            result: {
                videoId: youtube_id,
                title: data.title,
                type: 'mp3',
                quality: `${targetQuality}kbps`,
                filesize: data.filesize || 0,
                duration: data.duration || 0,
                download_url: data.link
            }
        };
    }

    if (cleanFormat === 'mp4') {
        if (!Array.isArray(data.formats) || !data.formats.length) {
            throw new Error('Gagal mengekstrak daftar format resolusi video.');
        }
        const targetQuality = customQuality ? String(customQuality).toLowerCase().replace('p', '') + 'p' : '720p';
        let selected = data.formats.find((v) => v.qualityLabel === targetQuality);
        if (!selected) {
            const urut = data.formats.slice().sort((a, b) => (a.height || 0) - (b.height || 0));
            selected = urut[0];
        }
        return {
            status: true,
            result: {
                videoId: youtube_id,
                title: data.title,
                type: 'mp4',
                quality: selected.qualityLabel,
                resolution: `${selected.width}x${selected.height}`,
                fps: selected.fps || 30,
                download_url: selected.url
            }
        };
    }

    throw new Error("Format tidak didukung, gunakan 'mp3' atau 'mp4'.");
}

async function downloadYoutube(url, format = 'mp4', customQuality = null) {
    try {
        const youtube_id = convertid(url) || (/^[a-zA-Z0-9_-]{11}$/.test(String(url || '').trim()) ? String(url).trim() : null);
        if (!youtube_id) throw new Error('URL/ID YouTube tidak valid.');

        const cleanFormat = String(format || 'mp4').toLowerCase().trim();

        if (cleanFormat === 'mp4') {
            const kesalahan = [];

            try {
                const hasil = await ambilFormatAndroid(youtube_id);
                return {
                    status: true,
                    result: {
                        videoId: youtube_id,
                        title: hasil.title,
                        type: 'mp4',
                        quality: hasil.quality,
                        resolution: (hasil.width && hasil.height) ? `${hasil.width}x${hasil.height}` : undefined,
                        fps: hasil.fps || 30,
                        download_url: hasil.download_url
                    }
                };
            } catch (e) {
                kesalahan.push(`client Android: ${e.message}`);
                console.error('[YTLIVE] SUMBER 1 (client Android) gagal, coba SUMBER 2 (youtubemp4.to):', e && e.message);
            }

            try {
                const hasil2 = await ambilDariYoutubeMp4To(url);
                return {
                    status: true,
                    result: {
                        videoId: youtube_id,
                        title: hasil2.title,
                        type: 'mp4',
                        quality: hasil2.quality,
                        download_url: hasil2.download_url
                    }
                };
            } catch (e2) {
                kesalahan.push(`youtubemp4.to: ${e2.message}`);
                console.error('[YTLIVE] SUMBER 2 (youtubemp4.to) gagal, coba SUMBER 3 (converter cadangan):', e2 && e2.message);
            }

            try {
                return await ambilDariFlvto(youtube_id, 'mp4', customQuality);
            } catch (e3) {
                kesalahan.push(`converter cadangan: ${e3.message}`);
                throw new Error(kesalahan.join(' | '));
            }
        }

        return await ambilDariFlvto(youtube_id, cleanFormat, customQuality);
    } catch (error) {
        return { status: false, message: error.message };
    }
}

module.exports = { searchYoutube, downloadYoutube, convertid };
