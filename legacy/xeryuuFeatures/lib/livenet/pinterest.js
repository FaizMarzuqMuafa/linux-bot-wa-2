/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */

const { CookieJar } = require('tough-cookie');

const PINTEREST_HOST = 'https://id.pinterest.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0';

const VIDEO_KEY_PREFERENSI = ['V_720P', 'V_EXP7', 'V_EXP6', 'V_EXP5', 'V_EXP4', 'V_EXP3', 'V_EXP2', 'V_EXP1'];

function bukanManifestHls(key, url) {
    if (!url) return false;
    if (/hls/i.test(key)) return false;
    if (/\.m3u8(\?|$)/i.test(url)) return false;
    return true;
}

function pickBestVideoUrl(videoList) {
    if (!videoList || typeof videoList !== 'object') return null;

    for (const key of VIDEO_KEY_PREFERENSI) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    for (const key of Object.keys(videoList)) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    return null;
}

async function searchPinterest(query, { limit = 20, bookmark = null } = {}) {
    const q = String(query || '').trim();
    if (!q) throw new Error("Query pencarian wajib diisi.");

    const jar = new CookieJar();

    const initRes = await fetch(`${PINTEREST_HOST}/`, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'accept-language': 'en-US,en;q=0.9',
        },
    });

    const setCookies = typeof initRes.headers.getSetCookie === 'function' ? initRes.headers.getSetCookie() : [];
    if (setCookies && setCookies.length) {
        for (const c of setCookies) {
            try { await jar.setCookie(c, PINTEREST_HOST); } catch (e) {  }
        }
    }

    const cookieString = await jar.getCookieString(PINTEREST_HOST);

    const sourceUrl = '/search/pins/?q=' + encodeURIComponent(q) + '&rs=typed';
    const dataPayload = JSON.stringify({
        options: {
            query: q,
            scope: 'pins',
            appliedProductFilters: '---',
            domains: null,
            user: null,
            seoDrawerEnabled: false,
            applied_unified_filters: null,
            auto_correction_disabled: false,
            journey_depth: null,
            source_id: null,
            source_module_id: null,
            source_url: sourceUrl,
            static_feed: false,
            selected_one_bar_modules: null,
            query_pin_sigs: null,
            page_size: null,
            price_max: null,
            price_min: null,
            query_image_pins: null,
            request_params: null,
            top_pin_ids: null,
            article: null,
            corpus: null,
            customized_rerank_type: null,
            filters: null,
            rs: 'typed',
            redux_normalize_feed: true,
            bookmarks: bookmark ? [bookmark] : []
        },
        context: {}
    });

    const url = `${PINTEREST_HOST}/resource/BaseSearchResource/get/?source_url=${encodeURIComponent(sourceUrl)}&data=${encodeURIComponent(dataPayload)}&_=${Date.now()}`;

    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'application/json, text/javascript, */*; q=0.01',
            'accept-language': 'en-US,en;q=0.9',
            'accept-encoding': 'gzip, deflate, br, zstd',
            'referer': `${PINTEREST_HOST}/`,
            'x-requested-with': 'XMLHttpRequest',
            'x-app-version': '8048c97',
            'x-pinterest-appstate': 'active',
            'x-pinterest-source-url': '/',
            'x-pinterest-pws-handler': 'www/index.js',
            'screen-dpr': '1.25',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'cookie': cookieString
        },
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = null; }

    const status = data && data.resource_response && data.resource_response.status === 'success' ? 'success' : 'failed';
    const rawResults = (data && data.resource_response && data.resource_response.data && data.resource_response.data.results) || [];

    const bookmarkMentah =
        (data && data.resource_response && data.resource_response.bookmark) ||
        (data && data.resource_response && data.resource_response.data && data.resource_response.data.bookmark) ||
        null;
    const bookmarkLanjut = (bookmarkMentah && bookmarkMentah !== '-end-') ? bookmarkMentah : null;

    const result = rawResults
        .map((pin) => ({
            id: pin.id,
            title: pin.grid_title || pin.title || null,
            description: pin.description || null,
            image: (pin.images && pin.images.orig && pin.images.orig.url) || null,
            thumb: (pin.images && (
                (pin.images['236x'] && pin.images['236x'].url) ||
                (pin.images['474x'] && pin.images['474x'].url) ||
                (pin.images['170x'] && pin.images['170x'].url) ||
                (pin.images.orig && pin.images.orig.url)
            )) || null,
            link: pin.link || null,
            domain: pin.domain || null,
            pinner: (pin.pinner && pin.pinner.full_name) || null,
            username: (pin.pinner && pin.pinner.username) || null,
            likes: (pin.reaction_counts && pin.reaction_counts['1']) || 0,
            created_at: pin.created_at || null,
            video: pickBestVideoUrl(pin.videos && pin.videos.video_list) || null,
        }))
        .filter((r) => r.image)
        .slice(0, limit);

    return {
        status,
        code: res.status,
        input: q,
        total: result.length,
        result,
        bookmark: bookmarkLanjut,
    };
}

module.exports = { searchPinterest, pickBestVideoUrl };
