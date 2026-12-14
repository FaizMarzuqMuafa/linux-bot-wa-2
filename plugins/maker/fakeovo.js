import { createSimulationWatermarkSvg } from '../../library/simulationWatermark.js';

const ENDPOINT = process.env.XERYUU_FAKEOVO_API_URL || 'https://kyzznekoo.zone.id/api/canvas/fake-ovo';
const MAX_NAME_LENGTH = 60;
const lastRequestAt = new Map();
const COOLDOWN_MS = 5000;

export async function markFakeOvoImage(inputBuffer, sharpFactory) {
  if (typeof sharpFactory !== 'function') {
    const sharpModule = await import('sharp');
    sharpFactory = sharpModule.default ?? sharpModule;
  }
  if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length < 16) {
    throw new Error('Provider tidak mengembalikan data gambar yang valid.');
  }
  const image = sharpFactory(inputBuffer, { failOn: 'error' });
  const metadata = await image.metadata();
  if (!metadata.width || !metadata.height || !['png', 'jpeg', 'webp'].includes(metadata.format)) {
    throw new Error('Respons provider bukan PNG/JPEG/WebP yang valid.');
  }
  const watermark = Buffer.from(createSimulationWatermarkSvg(metadata.width, metadata.height));
  return sharpFactory(inputBuffer, { failOn: 'error' })
    .composite([{ input: watermark, blend: 'over' }])
    .png()
    .toBuffer();
}

export async function requestFakeOvo(name, deps = {}) {
  let get = deps.get;
  if (typeof get !== 'function') {
    const axiosModule = await import('axios');
    const axios = axiosModule.default ?? axiosModule;
    get = axios.get;
  }
  const endpoint = deps.endpoint || ENDPOINT;
  const response = await get(`${endpoint}?q=${encodeURIComponent(name)}`, {
    responseType: 'arraybuffer',
    timeout: 20000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Xeryuu-MD/18.0)',
      Accept: 'image/png,image/jpeg,image/webp,application/json'
    },
    maxContentLength: 12 * 1024 * 1024,
    maxBodyLength: 12 * 1024 * 1024
  });
  return Buffer.from(response.data);
}

export default {
  name: 'fakeovo',
  commands: ['fakeovo', 'fake-ovo'],
  async execute(context = {}) {
    const m = context.m || context.msg || {};
    const conn = context.conn || context.sock;
    const reply = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
    const name = String(context.text || '').trim();
    if (!name) {
      if (typeof reply === 'function') await reply(`Format: ${context.prefix || '.'}${context.command || 'fakeovo'} nama\nContoh: ${context.prefix || '.'}fakeovo Budi`);
      return true;
    }
    if (name.length > MAX_NAME_LENGTH) {
      if (typeof reply === 'function') await reply(`Nama maksimal ${MAX_NAME_LENGTH} karakter.`);
      return true;
    }
    if (typeof conn?.sendMessage !== 'function' || !m.chat || !m.key) {
      if (typeof reply === 'function') await reply('Konteks pesan WhatsApp tidak lengkap.');
      return true;
    }
    const requester = String(context.sender || m.key.participant || m.key.remoteJid || m.chat);
    const lastRequest = lastRequestAt.get(requester) || 0;
    const remaining = COOLDOWN_MS - (Date.now() - lastRequest);
    if (remaining > 0) {
      if (typeof reply === 'function') await reply(`Tunggu ${Math.ceil(remaining / 1000)} detik sebelum memakai fakeovo lagi.`);
      return true;
    }
    lastRequestAt.set(requester, Date.now());
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
    try {
      const raw = await requestFakeOvo(name);
      const image = await markFakeOvoImage(raw);
      await conn.sendMessage(m.chat, {
        image,
        caption: `🟣 *FAKE OVO • XERYUU-MD*\nNama contoh: ${name}\n\n⚠️ bukan saldo aktual atau bukti transaksi.`
      }, { quoted: m });
      await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
      console.error('[FAKE OVO ERROR]', error?.stack || error);
      await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
      if (typeof reply === 'function') await reply(`❌ Fake OVO gagal: ${String(error?.message || error).slice(0, 240)}`);
    }
    return true;
  }
};
