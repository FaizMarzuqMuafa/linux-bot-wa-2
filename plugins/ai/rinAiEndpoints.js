import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { RIN_AI_ENDPOINTS, requestRinAIEndpoint, parseRinAIParameters } from '../../library/rinAiEndpointClient.js';

const DIRECT_COMMANDS = Object.freeze({
  aicostum: 'aicostum',
  algolia: 'algolia',
  asyntai: 'asyntai',
  blackboxai: 'blackbox-ai',
  'blackbox-ai': 'blackbox-ai'
});

function usage(command, endpointName, prefix) {
  const endpoint = RIN_AI_ENDPOINTS[endpointName];
  const fieldCount = Number.isInteger(endpoint?.params)
    ? `Endpoint ini meminta ${endpoint.params} parameter.`
    : 'Jumlah parameter ikuti formulir GET di dokumentasi.';
  const syntax = endpoint?.params === 2
    ? `${prefix}${command} nama_field_1="nilai" nama_field_2="nilai"`
    : `${prefix}${command} nama_field="pertanyaan"`;
  return `🤖 *${endpointName.toUpperCase()} — Rin API*\n\n` +
    `${endpoint.description}\n${fieldCount}\n\n` +
    `Cara pakai: ${syntax}\n\n` +
    `Buka https://apiii-xrina.my.id/docs, pilih endpoint ${endpoint.path}, tekan GET, lalu ganti nama_field dengan nama parameter yang benar-benar ditampilkan. Nama field di atas hanya contoh format, bukan nama parameter dari API.`;
}

export async function executeRinAIEndpoint(context = {}, deps = {}) {
  const command = String(context.command || '').toLowerCase().replace(/^\./, '');
  const prefix = context.prefix || '.';
  const sendText = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
  const endpointName = DIRECT_COMMANDS[command] || '';
  if (!endpointName || !RIN_AI_ENDPOINTS[endpointName]) return false;

  const rawParameters = String(context.text || '').trim();
  if (!rawParameters) {
    if (typeof sendText === 'function') await sendText(usage(command, endpointName, prefix));
    return true;
  }

  let params;
  try {
    params = parseRinAIParameters(rawParameters);
  } catch (error) {
    if (typeof sendText === 'function') await sendText(`❌ ${error.message}\n\n${usage(command, endpointName, prefix)}`);
    return true;
  }

  try {
    const result = await (deps.requestRinAIEndpoint || requestRinAIEndpoint)(endpointName, params, deps);
    if (result.type === 'image') {
      const conn = context.conn;
      if (typeof conn?.sendMessage !== 'function') throw new Error('Koneksi WhatsApp tidak menyediakan sendMessage untuk output gambar.');
      await conn.sendMessage(context.m?.chat, { image: result.buffer, caption: `🤖 Rin AI (${result.endpoint})` }, { quoted: context.m });
    } else if (typeof sendText === 'function') {
      await sendText(`🤖 *${endpointName.toUpperCase()}*\n\n${result.text}`);
    }
  } catch (error) {
    if (typeof sendText === 'function') await sendText(`❌ ${endpointName} gagal: ${String(error?.message || error).slice(0, 500)}`);
  }
  return true;
}

export default withAIImageSupport({
  name: 'rin-ai-endpoints',
  commands: Object.keys(DIRECT_COMMANDS),
  async execute(context) { return executeRinAIEndpoint(context); }
});
