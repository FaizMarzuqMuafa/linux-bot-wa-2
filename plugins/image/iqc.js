import axios from 'axios';

// IQC (iPhone Quote) — diport dari Mornye_Update:
//   - canvas/iqc  -> my.izuka-api.xyz/api/canvas/iqc   (mendukung reply teks)
//   - maker/iqc   -> brat.siputzx.my.id/iphone-quoted  (server utama maker)
//   - fallback    -> api.nexray.eu.cc/maker/iqc
// Endpoint lama Xeryuu (depay.cloud, api-faa.my.id) dibuang karena membalas 403.
// Semua respons divalidasi sebagai gambar lebih dulu, lalu dikirim sebagai buffer.

const MAX_LENGTH = 4000;
const REQUEST_TIMEOUT_MS = 20000;
const BROWSER_HEADERS = Object.freeze({
  'User-Agent': 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  'Accept': 'image/avif,image/webp,image/apng,image/*,application/json,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8'
});

const jamWib = () => {
  try {
    return new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false })
      .format(new Date()).replace(':', '.');
  } catch {
    return '12.00';
  }
};

const buildEndpoints = text => {
  const encoded = encodeURIComponent(text);
  return [
    { name: 'izuka', url: `https://my.izuka-api.xyz/api/canvas/iqc?text=${encoded}` },
    {
      name: 'siputzx',
      url: `https://brat.siputzx.my.id/iphone-quoted?time=${encodeURIComponent(jamWib())}&batteryPercentage=90&carrierName=AXIS&messageText=${encoded}&emojiStyle=apple`
    },
    { name: 'nexray', url: `https://api.nexray.eu.cc/maker/iqc?text=${encoded}` }
  ];
};

const isImageBuffer = (buffer, contentType = '') => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 200) return false;
  if (/^image\//i.test(String(contentType))) return true;
  return (
    (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) ||
    (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) ||
    buffer.toString('ascii', 0, 3) === 'GIF' ||
    (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP')
  );
};

const httpGet = url => axios.get(url, {
  responseType: 'arraybuffer',
  timeout: REQUEST_TIMEOUT_MS,
  headers: BROWSER_HEADERS,
  maxRedirects: 5,
  validateStatus: status => status >= 200 && status < 300
});

const readImageResponse = async response => {
  const contentType = String(response.headers?.['content-type'] || '').toLowerCase();
  const buffer = Buffer.from(response.data || []);
  if (isImageBuffer(buffer, contentType)) return buffer;

  let data = null;
  try { data = JSON.parse(buffer.toString('utf8')); } catch {}
  if (data && typeof data === 'object') {
    const imageUrl = [
      data.image, data.image_url, data.imageUrl, data.url, data.output,
      data.result?.image, data.result?.image_url, data.result?.imageUrl, data.result?.url, data.result?.output,
      data.data?.image, data.data?.image_url, data.data?.imageUrl, data.data?.url, data.data?.output,
      data.result?.data?.image, data.data?.result?.image
    ].find(value => typeof value === 'string' && /^https?:\/\//i.test(value.trim()));

    if (imageUrl) {
      const imageResponse = await httpGet(imageUrl.trim());
      const imageBuffer = Buffer.from(imageResponse.data || []);
      const imageType = String(imageResponse.headers?.['content-type'] || '').toLowerCase();
      if (isImageBuffer(imageBuffer, imageType)) return imageBuffer;
      throw new Error(`URL hasil API tidak berisi gambar (${imageType || 'tipe tidak diketahui'}).`);
    }

    const encoded = [
      data.base64, data.image_base64,
      data.result?.base64, data.result?.image_base64,
      data.data?.base64, data.data?.image_base64
    ].find(value => typeof value === 'string' && value.trim().length > 100);
    if (encoded) {
      const raw = encoded.trim();
      const dataUriType = raw.match(/^data:(image\/[^;]+);base64,/i)?.[1] || '';
      const decoded = Buffer.from(raw.replace(/^data:image\/[^;]+;base64,/i, ''), 'base64');
      if (isImageBuffer(decoded, dataUriType)) return decoded;
    }
  }
  throw new Error(`Respons API bukan gambar (${contentType || 'tipe tidak diketahui'}).`);
};

const describeError = error => {
  const status = error?.response?.status;
  if (status === 403 || status === 401) return `Server pembuat gambar menolak permintaan (${status})`;
  if (status === 429) return 'Server pembuat gambar sedang penuh (429)';
  if (status >= 500) return `Server pembuat gambar sedang error (${status})`;
  if (error?.code === 'ECONNABORTED' || /timeout/i.test(String(error?.message))) return 'Server pembuat gambar terlalu lama merespons';
  return String(error?.message || 'Terjadi kesalahan saat memproses IQC').slice(0, 120);
};

export async function createIqcImage(text) {
  const failures = [];
  for (const endpoint of buildEndpoints(text)) {
    try {
      const image = await readImageResponse(await httpGet(endpoint.url));
      if (image) return image;
    } catch (error) {
      failures.push(`${endpoint.name}: ${describeError(error)}`);
      console.error('[XERYUU IQC ENDPOINT]', endpoint.name, error?.message || error);
    }
  }
  const failure = new Error(failures.length ? failures[failures.length - 1].replace(/^\w+: /, '') : 'Semua server IQC gagal memberikan gambar.');
  failure.detail = failures;
  throw failure;
}

export default {
  name: 'iqc',
  commands: ['iqc'],
  async execute(context = {}) {
    const { conn, m, prefix = '.' } = context;
    const reply = context.replyV1 || context.reply;
    const react = emoji => conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => {});

    const prompt = String(context.text || context.args?.join(' ') || m?.quoted?.text || '').trim();
    if (!prompt) {
      await react('💬');
      await reply(
        `📱 *ɪᴘʜᴏɴᴇ ǫᴜᴏᴛᴇ ᴄʀᴇᴀᴛᴏʀ*\n\n` +
        `Masukkan teks atau reply pesan teks yang ingin dijadikan quote.\n` +
        `Contoh: *${prefix}iqc Aku baik-baik saja, hanya sedang belajar ikhlas ♡*`
      );
      return true;
    }
    if (prompt.length > MAX_LENGTH) {
      await reply(`💬 Teks terlalu panjang. Maksimal ${MAX_LENGTH} karakter.`);
      return true;
    }

    await react('⏳');
    try {
      const image = await createIqcImage(prompt);
      await conn.sendMessage(m.chat, { image, caption: '*✨ iPhone chat berhasil dibuat*' }, { quoted: m });
      await react('✅');
    } catch (error) {
      console.error('[XERYUU IQC]', error?.detail || error?.message || error);
      await react('❌');
      await reply(
        `╭─「 ⚠️ *ɪǫᴄ ɢᴀɢᴀʟ* 」\n` +
        `│ Gambar quote belum berhasil dibuat.\n` +
        `│ Alasan: ${String(error?.message || 'Terjadi kesalahan saat memproses IQC').slice(0, 150)}\n` +
        `╰ Semua server sudah dicoba. Coba lagi beberapa saat ya. ♡`
      );
    }
    return true;
  }
};
