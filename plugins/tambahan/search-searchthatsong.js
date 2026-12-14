import httpImport from 'node:http';
import httpsImport from 'node:https';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var httpModule = httpImport; var httpInterop = interopRequireDefault(httpModule);
var httpsModule = httpsImport; var httpsInterop = interopRequireDefault(httpsModule);
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const pluginConfig = {
  name: "searchthatsong",
  alias: ["sts", "carilagu"],
  category: "search",
  description: "Mencari detail sebuah lagu dari lirik atau potongan kata",
  usage: ".searchthatsong <potongan lirik>",
  example: ".searchthatsong ku menangis membayangkan",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

const BASE_URL = "https://searchthatsong.com";
const USER_AGENT = "Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 VyrSTS/1.0";

function vyrRequest(method, url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const isHttps = parsed.protocol === "https:";
    const lib = isHttps ? httpsInterop.default : httpInterop.default;
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: parsed.hostname,
      port: parsed.port || (isHttps ? 443 : 80),
      path: parsed.pathname + parsed.search,
      method,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/plain, */*",
        "User-Agent": USER_AGENT,
        "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
        ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
        ...headers,
      },
    };
    const req = lib.request(options, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const raw = Buffer.concat(chunks).toString();
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(raw) });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, data: raw });
        }
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function extractSessionId(setCookieArr) {
  if (!setCookieArr) return null;
  const cookies = Array.isArray(setCookieArr) ? setCookieArr : [setCookieArr];
  for (const c of cookies) {
    const m = c.match(/session_id=([^;]+)/);
    if (m) return m[1];
  }
  return null;
}

async function routePreviewImpl(query, sessionCookie = "") {
  const headers = sessionCookie ? { Cookie: sessionCookie } : {};
  const res = await vyrRequest("POST", `${BASE_URL}/api/search/route-preview`, { query }, headers);
  if (res.status !== 200) throw new Error(`request failed [rp] status=${res.status}`);
  const sid = extractSessionId(res.headers["set-cookie"]);
  return { route: res.data, sessionId: sid };
}

async function fullSearch(query, routePreview, sessionId = "") {
  const headers = sessionId ? { Cookie: `session_id=${sessionId}` } : {};
  const res = await vyrRequest("POST", `${BASE_URL}/`, { data: query, route_preview: routePreview, search_mode: "web_search" }, headers);
  if (res.status !== 200) throw new Error(`request failed [fs] status=${res.status}`);
  return res.data;
}

function buildResult(raw) {
  const a = raw.answer || raw;
  return {
    song: nullishCoalesce(a.song, () => ( null)),
    artist: nullishCoalesce(a.artist, () => ( null)),
    album: nullishCoalesce(a.album, () => ( null)),
    year: nullishCoalesce(nullishCoalesce(a.year_song_released, () => ( a.year)), () => ( null)),
    genre: nullishCoalesce(a.genre, () => ( null)),
    confidence: nullishCoalesce(a.router_confidence, () => ( null)),
    lyrics: (a.plain_lyrics && a.plain_lyrics !== "n/a") ? a.plain_lyrics : null,
    relevantChunk: (a.most_relevant_chunk && a.most_relevant_chunk !== "n/a") ? a.most_relevant_chunk : null,
    previewUrl: nullishCoalesce(a.preview_audio_url, () => ( null)),
    albumArtwork: nullishCoalesce(nullishCoalesce(a.album_artwork_url, () => ( a.album_artwork)), () => ( null)),
    youtubeUrl: nullishCoalesce(nullishCoalesce(a.Youtube_URL, () => ( a.youtube_url)), () => ( null)),
  };
}

async function search(query) {
  const { route: routeData, sessionId } = await routePreviewImpl(query, "");
  const sid = sessionId || routeData.session_id;
  const routePreview = nullishCoalesce(routeData.route, () => ( routeData));
  const fullData = await fullSearch(query, routePreview, sid);
  return buildResult(fullData);
}

async function handler(m, { sock }) {
  const query = m.args.join(" ") || optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value()]);

  if (!query) {
    return m.reply("❌ Masukkan potongan lirik atau nama lagu yang ingin dicari.\n\nContoh: `.sts ku menangis membayangkan`");
  }

  await m.react("🕕");

  try {
    const result = await search(query);

    if (!result.song) {
      await m.react("❌");
      return m.reply("⚠️ Lagu tidak ditemukan. Coba gunakan lirik yang lebih spesifik.");
    }

    let caption = `🎵 *SEARCH THAT SONG* 🎵\n\n`;
    caption += `*Judul:* ${result.song}\n`;
    if (result.artist) caption += `*Artis:* ${result.artist}\n`;
    if (result.album) caption += `*Album:* ${result.album}\n`;
    if (result.year) caption += `*Tahun:* ${result.year}\n`;
    if (result.genre) caption += `*Genre:* ${result.genre}\n`;
    if (result.youtubeUrl) caption += `*YouTube:* ${result.youtubeUrl}\n`;
    if (result.relevantChunk) caption += `\n*Match:* ${result.relevantChunk}\n`;
    
    if (result.albumArtwork) {
      await sock.sendMessage(m.chat, {
        image: { url: result.albumArtwork },
        caption: caption.trim()
      }, { quoted: m });
    } else {
      await m.reply(caption.trim());
    }

    if (result.lyrics) {
      await sock.sendMessage(m.chat, { text: `*Lirik:*\n\n${result.lyrics}` }, { quoted: m });
    }

    if (result.previewUrl) {
      await sock.sendMessage(m.chat, {
        audio: { url: result.previewUrl },
        mimetype: "audio/mpeg",
        ptt: false
      }, { quoted: m });
    }

    await m.react("✅");

  } catch (error) {
    console.error("[SearchThatSong]", error.message);
    await m.react("☢");
    m.reply("😔 Terjadi kesalahan saat mencari lagu. Server mungkin sedang bermasalah.");
  }
}

export default createPortedPlugin({
  name: "tambahan:searchthatsong",
  commands: ["searchthatsong", "sts", "carilagu"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
