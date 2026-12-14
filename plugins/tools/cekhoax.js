import { extractUrls, readLinkedPage, verifyClaim, MIN_OFFICIAL_SOURCES } from '../../library/cekHoax.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAX_MEDIA_BYTES = 12 * 1024 * 1024;
const MIN_CLAIM_LENGTH = 15;

function getGeminiKey() {
  return [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    globalThis.xeryuuApiKeys?.geminiApiKey,
    globalThis.xeryuuApiKeys?.googleApiKey,
    globalThis.geminiApiKey
  ].map(value => String(value || '').trim()).find(Boolean) || '';
}

async function describeMediaClaim(buffer, mimetype) {
  const apiKey = getGeminiKey();
  if (!apiKey) return { error: 'Cek hoax untuk foto/video butuh Gemini API key (GEMINI_API_KEY).' };
  const model = process.env.XERYUU_GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const prompt = 'Baca semua teks dan konteks di media ini. Tulis klaim berita utamanya dalam 1-2 kalimat Bahasa Indonesia ' +
    '(siapa, apa, kapan, di mana jika terlihat). Jangan menambah fakta yang tidak terlihat. ' +
    'Jika tidak ada klaim berita, balas persis: TIDAK ADA KLAIM';
  const response = await fetch(`${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ inline_data: { mime_type: mimetype, data: buffer.toString('base64') } }, { text: prompt }] }]
    })
  });
  if (!response.ok) return { error: `Gemini gagal membaca media (HTTP ${response.status}).` };
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join(' ').trim() || '';
  if (!text || /TIDAK ADA KLAIM/i.test(text)) return { error: 'Tidak ada klaim berita yang terbaca dari media itu.' };
  return { claim: text };
}

async function claimFromLink(url) {
  const page = await readLinkedPage(url);
  const claim = [page.title, page.description].filter(Boolean).join('. ').trim();
  if (claim.length >= MIN_CLAIM_LENGTH) return { claim };
  return { error: 'Isi link tidak bisa dibaca (kemungkinan perlu login). Kirim screenshot-nya lalu ketik command lagi.' };
}

async function downloadMedia(target) {
  if (typeof target.download !== 'function') throw new Error('Media tidak bisa diunduh.');
  const buffer = Buffer.from(await target.download());
  if (!buffer.length) throw new Error('Media kosong.');
  if (buffer.length > MAX_MEDIA_BYTES) throw new Error('Ukuran media melebihi 12 MB.');
  return buffer;
}

async function resolveClaim(m, text) {
  const target = m.quoted || m;
  const mimetype = (target.msg || target).mimetype || '';
  if (/^(image|video)\//.test(mimetype)) {
    return describeMediaClaim(await downloadMedia(target), mimetype);
  }
  const quotedText = String(m.quoted?.text || '');
  const combined = `${text || ''} ${quotedText}`.trim();
  const [url] = extractUrls(combined);
  if (url) return claimFromLink(url);
  if (combined.length >= MIN_CLAIM_LENGTH) return { claim: combined };
  return { error: 'Kirim command bersama link, foto, video, atau teks berita. Contoh: .cekhoax https://...' };
}

export default {
  name: 'tools:cekhoax',
  commands: ['cekhoax', 'cekhoaks', 'ceksoax'],
  async execute(context = {}) {
    const { m, text } = context;
    const reply = context.replyV1 || context.reply;
    await reply(`🔎 Memeriksa berita ke minimal ${MIN_OFFICIAL_SOURCES} sumber resmi, tunggu sebentar...`);
    try {
      const resolved = await resolveClaim(m, text);
      if (resolved.error) {
        await reply(resolved.error);
        return false;
      }
      const result = await verifyClaim(resolved.claim);
      await reply(result.report);
    } catch (error) {
      await reply(`❌ Cek hoax gagal: ${String(error?.message || error).slice(0, 160)}`);
      return false;
    }
    return true;
  }
};
