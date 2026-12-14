const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

export const AI_VISION_COMMANDS = Object.freeze(new Set([
  'ai', 'ask', 'pix', 'chatgpt', 'chatgpt2', 'openai', 'gpt', 'gemini', 'gem', 'gai',
  'claude', 'bard', 'copilotthink', 'agent', 'agen', 'omp', 'aiagent', 'dolphin',
  'epsilon', 'felo', 'gita', 'jeeves', 'kurumi', 'muslim-ai', 'powerbrain',
  'publicai', 'airealtime', 'paimon', 'aipaimon', 'dion', 'duckai', 'duck',
  'duckchat', 'ddgai', 'kimi', 'koding', 'kode', 'code', 'coding', 'ngoding',
  'metaai', 'richaim', 'characterai', 'cai', 'cchat', 'waguri',
  'privateai', 'xnalzairespon', 'fixerror'
]));

const STYLE_PROMPT = [
  'Kamu adalah asisten AI di WhatsApp bernama Xeryuu.',
  'Balas dengan gaya santai, gaul sewajarnya, natural, dan tidak kaku. Ikuti bahasa pengguna; utamakan Bahasa Indonesia sehari-hari.',
  'Jangan memaksakan slang, jangan berlebihan memakai emoji, dan tetap akurat.',
  'Pahami gambar yang dilampirkan dan jawab pertanyaan pengguna berdasarkan hal yang benar-benar terlihat.',
  'Jangan mengarang detail yang tidak terbaca. Sebutkan bila gambar buram atau informasinya tidak cukup.',
  'Jangan membuat tabel Markdown, tabel ASCII, atau fake table. Gunakan paragraf atau daftar poin biasa.',
  'Jangan mengaku telah mencari internet, menjalankan kode, atau melakukan tindakan yang belum dilakukan.'
].join(' ');

function unwrapMessage(value) {
  let current = value;
  for (let depth = 0; depth < 8; depth += 1) {
    if (!current || typeof current !== 'object') return {};
    const next = current.ephemeralMessage?.message
      || current.viewOnceMessage?.message
      || current.viewOnceMessageV2?.message
      || current.viewOnceMessageV2Extension?.message
      || current.documentWithCaptionMessage?.message
      || current.editedMessage?.message
      || current.deviceSentMessage?.message;
    if (!next) return current;
    current = next;
  }
  return current || {};
}

function isImageNode(node) {
  if (!node || typeof node !== 'object') return false;
  const mime = String(node.mimetype || node.mimeType || '').toLowerCase();
  return mime.startsWith('image/') || Boolean(node.url && node.mediaKey && node.fileSha256 && node.fileEncSha256);
}

function imageDescriptor(message, quoted = false) {
  if (!message) return null;
  const direct = message.msg && isImageNode(message.msg) ? message.msg : null;
  const rawMessage = unwrapMessage(message.message || message.rawMessage || {});
  const type = String(message.type || '').replace(/Message$/i, '').toLowerCase();
  const wrappedNode = type === 'image' ? rawMessage.imageMessage : null;
  const image = direct || (isImageNode(wrappedNode) ? wrappedNode : null);
  if (!image) return null;
  return {
    image,
    mime: String(image.mimetype || image.mimeType || 'image/jpeg').split(';')[0].toLowerCase(),
    quoted,
    size: image.fileLength
  };
}

function safeLength(value) {
  try {
    if (typeof value?.toNumber === 'function') return value.toNumber();
    if (value && typeof value === 'object' && Number.isFinite(Number(value.low))) return Number(value.low);
    return Number(value || 0);
  } catch { return 0; }
}

function getGeminiKey() {
  const values = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    globalThis.xeryuuApiKeys?.geminiApiKey,
    globalThis.xeryuuApiKeys?.googleApiKey,
    globalThis.xeryuuApiKeys?.gemini,
    globalThis.xeryuuApiKeys?.google,
    globalThis.geminiApiKey,
    globalThis.apikey?.gemini,
    globalThis.apikey?.google
  ];
  return values.map(value => String(value || '').trim()).find(Boolean) || '';
}

async function downloadImage(message, quoted) {
  const method = quoted ? message?.quoted?.download : message?.download;
  if (typeof method !== 'function') throw new Error('Fungsi unduh gambar tidak tersedia pada pesan ini.');
  const buffer = await method.call(quoted ? message.quoted : message);
  if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) throw new Error('Unduhan gambar tidak menghasilkan data biner.');
  const bytes = Buffer.from(buffer);
  if (!bytes.length) throw new Error('Gambar kosong atau gagal diunduh.');
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error('Ukuran gambar terlalu besar. Batas maksimal 12 MB.');
  return bytes;
}

function normalizeAnswer(value) {
  const text = String(value || '').replace(/\r/g, '').trim();
  if (!text) return '';
  const lines = text.split('\n');
  const output = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const next = lines[i + 1] || '';
    const isHeader = line.includes('|') && line.trim().length > 2;
    const isDivider = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(next);
    if (!isHeader || !isDivider) {
      output.push(line);
      continue;
    }

    const cells = value => value.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
    const headers = cells(line);
    i += 2;
    let rowNumber = 0;
    while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
      const values = cells(lines[i]);
      const fields = headers.map((header, index) => ({ header, value: values[index] || '' }))
        .filter(field => field.header && field.value);
      if (fields.length) {
        output.push(`• ${fields.map(field => `**${field.header}:** ${field.value}`).join(' · ')}`);
      }
      rowNumber += 1;
      i += 1;
    }
    i -= 1;
  }
  return output.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

async function askGeminiVision({ apiKey, image, mime, prompt }) {
  const model = String(process.env.XERYUU_GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim();
  if (!/^[a-zA-Z0-9._-]{1,100}$/.test(model)) throw new Error('Nama model Gemini tidak valid.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch(`${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: STYLE_PROMPT }] },
        contents: [{ role: 'user', parts: [
          { inlineData: { mimeType: mime, data: image.toString('base64') } },
          { text: prompt }
        ] }],
        generationConfig: { temperature: 0.65, maxOutputTokens: 4096 }
      }),
      signal: controller.signal
    });
    const raw = await response.text();
    let payload;
    try { payload = JSON.parse(raw); }
    catch { throw new Error(`Gemini mengembalikan respons non-JSON (HTTP ${response.status}).`); }
    if (!response.ok) {
      const detail = payload?.error?.message || `HTTP ${response.status}`;
      throw new Error(`Gemini gagal: ${String(detail).slice(0, 220)}`);
    }
    const answer = (payload?.candidates?.[0]?.content?.parts || []).map(part => part?.text || '').join('').trim();
    if (!answer) throw new Error(payload?.promptFeedback?.blockReason
      ? `Permintaan gambar tidak diproses: ${payload.promptFeedback.blockReason}.`
      : 'Gemini tidak mengembalikan jawaban untuk gambar ini.');
    return normalizeAnswer(answer);
  } finally {
    clearTimeout(timeout);
  }
}

export async function handleAIImageCommand(command, context = {}) {
  const normalized = String(command || context.command || '').trim().toLowerCase();
  if (!AI_VISION_COMMANDS.has(normalized)) return false;

  const message = context.m;
  if (!message) return false;
  const currentImage = imageDescriptor(message);
  const quotedImage = imageDescriptor(message.quoted, true);
  const descriptor = currentImage || quotedImage;
  if (!descriptor) return false;

  const reply = context.replyV1 || context.reply;
  if (typeof reply !== 'function') throw new Error('Fungsi balas pesan tidak tersedia untuk AI gambar.');
  const mime = descriptor.mime;
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(mime)) {
    await reply(`❌ Format ${mime || 'gambar'} belum didukung. Kirim JPG, PNG, atau WEBP.`);
    return true;
  }
  const reportedSize = safeLength(descriptor.size);
  if (reportedSize > MAX_IMAGE_BYTES) {
    await reply('❌ Ukuran gambar terlalu besar. Batas maksimal 12 MB.');
    return true;
  }

  const apiKey = getGeminiKey();
  if (!apiKey) {
    await reply('⚙️ Fitur AI gambar butuh Gemini API key. Atur GEMINI_API_KEY di environment server atau `xeryuuApiKeys.geminiApiKey` di settings.js.');
    return true;
  }

  const text = String(context.text || '').trim();
  const caption = String(descriptor.image.caption || (descriptor.quoted ? message.quoted?.text : '') || '').trim();
  const prompt = text || (caption ? `Tolong jelaskan gambar ini. Keterangan yang dikirim: ${caption}` : 'Jelaskan isi gambar ini. Sebutkan detail penting dan tulisan yang bisa dibaca.');

  try {
    try { await message.react?.('⏳'); } catch {}
    await reply('⏳ Lagi kulihat gambarnya dulu...');
    const image = await downloadImage(message, descriptor.quoted);
    const answer = await askGeminiVision({ apiKey, image, mime, prompt });
    await reply(answer);
    try { await message.react?.('✨'); } catch {}
  } catch (error) {
    console.error('[XERYUU AI VISION]', error?.stack || error);
    try { await message.react?.('❌'); } catch {}
    await reply(`❌ Aku belum bisa membaca gambar itu: ${String(error?.message || error).slice(0, 220)}`);
  }
  return true;
}

export default { handleAIImageCommand, AI_VISION_COMMANDS };
