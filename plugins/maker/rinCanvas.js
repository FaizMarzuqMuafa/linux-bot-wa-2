import { RIN_CANVAS_ENDPOINTS, parseCanvasParameters, requestRinCanvas } from '../../library/rinCanvasClient.js';

const COMMAND_ENDPOINTS = Object.freeze({
  fakeffapi: 'fakeff',
  fakeff2: 'fakeff2',
  fakeffduo: 'fakeffduo',
  fakegcapi: 'fakegc',
  callandro: 'call-andro',
  'call-andro': 'call-andro',
  callios: 'call-ios',
  'call-ios': 'call-ios',
  codesnap: 'codesnap',
  fakechapi: 'fakech'
});

function help(prefix) {
  const rows = Object.entries(COMMAND_ENDPOINTS).map(([command, endpointName]) => {
    const endpoint = RIN_CANVAS_ENDPOINTS[endpointName];
    return `• ${prefix}${command} — ${endpoint.description} (${endpoint.params} parameter)`;
  });
  return `🎨 *RIN CANVAS — COMMAND LANGSUNG*\n\n` +
    `Dokumentasi: https://apiii-xrina.my.id/docs\n` +
    `Setiap endpoint yang tersedia punya command sendiri; tidak perlu command daftar endpoint.\n\n` +
    `Gunakan nama field persis seperti formulir GET, format key=value. Contoh format saja: ${prefix}codesnap field1="nilai" field2=dark ...\n\n` +
    `${rows.join('\n')}\n\n` +
    `Nama field di contoh bukan nama parameter yang diklaim benar. Ambil field sebenarnya dari formulir GET di Docs. Endpoint fake saldo DANA/GoPay tetap tidak dipanggil melalui API eksternal; command mockup lokal Xeryuu tetap tersedia.`;
}

function findReply(context) {
  return typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
}

export async function executeRinCanvas(context = {}, deps = {}) {
  const command = String(context.command || '').toLowerCase().replace(/^\./, '');
  const prefix = context.prefix || '.';
  const sendText = findReply(context);
  const conn = context.conn;
  const m = context.m || {};

  if (command === 'canvashelp') {
    if (typeof sendText === 'function') await sendText(help(prefix));
    return true;
  }

  const endpointName = COMMAND_ENDPOINTS[command];
  if (!endpointName || !RIN_CANVAS_ENDPOINTS[endpointName]) return false;
  const rawParameters = String(context.text || '').trim();
  if (!rawParameters) {
    if (typeof sendText === 'function') await sendText(help(prefix));
    return true;
  }

  let parameters;
  try {
    parameters = parseCanvasParameters(rawParameters);
  } catch (error) {
    if (typeof sendText === 'function') await sendText(`❌ ${error.message}\n\n${help(prefix)}`);
    return true;
  }

  try {
    if (typeof conn?.sendMessage !== 'function') throw new Error('Koneksi WhatsApp tidak menyediakan sendMessage.');
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
    const result = await (deps.requestRinCanvas || requestRinCanvas)(endpointName, parameters, deps);
    await conn.sendMessage(m.chat, {
      image: result.buffer,
      caption: `🎨 *RIN CANVAS — ILUSTRASI*\nEndpoint: ${result.endpoint}\nProvider: ${result.provider}\n\nHasil mockup/ilustrasi; bukan bukti kejadian, identitas, atau transaksi nyata.`
    }, { quoted: m });
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
  } catch (error) {
    console.error('[RIN CANVAS ERROR]', error?.stack || error);
    await conn?.sendMessage?.(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    if (typeof sendText === 'function') await sendText(`❌ Gagal membuat Canvas: ${String(error?.message || error).slice(0, 500)}`);
  }
  return true;
}

export default {
  name: 'rin-canvas',
  commands: ['canvashelp', ...Object.keys(COMMAND_ENDPOINTS)],
  async execute(context) { return executeRinCanvas(context); }
};
