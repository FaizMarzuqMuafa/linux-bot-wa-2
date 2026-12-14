/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const axios = require('axios');

const NEOXR_BASE = 'https://api.neoxr.eu';

async function youtubeNeoxr(url, opts = {}) {
    if (!url) throw new Error('URL YouTube wajib diisi.');

    const apikey = opts.apikey || (Array.isArray(global.apikey && global.apikey.neoxr) ? global.apikey.neoxr[0] : global.apikey && global.apikey.neoxr);
    if (!apikey) throw new Error('API key neoxr belum diisi (apikey.neoxr di config.js).');

    const quality = opts.quality || '360p';

    const apiUrl = `${NEOXR_BASE}/api/youtube?url=${encodeURIComponent(url)}` +
        `&type=video&quality=${encodeURIComponent(quality)}&apikey=${encodeURIComponent(apikey)}`;

    const res = await axios.get(apiUrl, {
        timeout: opts.timeout || 120000,
        validateStatus: () => true
    });

    if (res.status !== 200) throw new Error(`HTTP ${res.status} dari api.neoxr.eu`);

    const body = res.data;
    if (!body || body.status !== true) {
        throw new Error(`ditolak: ${(body && (body.message || body.msg)) || 'tanpa keterangan'}`);
    }

    const link = (body.data && body.data.url) || body.url;
    if (!link) throw new Error('tidak mengembalikan link video.');

    return {
        title: body.title || (body.data && body.data.title) || null,
        quality: (body.data && body.data.quality) || quality,
        download_url: link
    };
}

module.exports = { youtubeNeoxr };
