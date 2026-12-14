import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanText } from './provider.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PAGE_FILE = path.join(__dirname, '..', 'richhtmlPages', 'richtiktokscrollV18.html');
const PLACEHOLDER = '__XERYUU_TIKTOK_SCROLL_BOOTSTRAP__';

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function buildRichTikTokPage({ mode, query, results, apiBase = '', initialError = '', nextCursor = '' }) {
  const html = fs.readFileSync(PAGE_FILE, 'utf8');
  if (!html.trim()) throw new Error('File Rich HTML TikTok Scroll kosong.');
  if (!html.includes(PLACEHOLDER)) throw new Error('Bootstrap Rich HTML TikTok Scroll tidak ditemukan.');
  const payload = {
    mode: mode === 'fyp' ? 'fyp' : 'search',
    query: cleanText(query, 100),
    results: Array.isArray(results) ? results.slice(0, 12) : [],
    apiBase: String(apiBase || ''),
    nextCursor: String(nextCursor || ''),
    initialError: cleanText(initialError, 220)
  };
  const built = html.replace(PLACEHOLDER, safeJson(payload));
  if (Buffer.byteLength(built, 'utf8') > 4 * 1024 * 1024) {
    throw new Error('Rich HTML TikTok Scroll terlalu besar.');
  }
  return built;
}

export { buildRichTikTokPage };
export default { buildRichTikTokPage };
