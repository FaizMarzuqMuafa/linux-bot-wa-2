import { parseCanvasParameters } from './rinCanvasClient.js';

const BASE = 'https://apiii-xrina.my.id';
export const RIN_AI_ENDPOINTS = Object.freeze({
  aicostum: { path: '/ai/aicostum', params: 2, description: 'Chat dengan karakter AI yang bisa dikustomisasi' },
  algolia: { path: '/ai/algolia', params: 1, description: 'Tanya jawab dengan Algolia Agent' },
  asyntai: { path: '/ai/asyntai', params: 1, description: 'Tanya jawab dengan Asyntai' },
  'blackbox-ai': { path: '/ai/blackbox-ai', params: 1, description: 'Tanya jawab dan bantuan coding dengan Blackbox AI' },
  chatgpt: { path: '/ai/chatgpt', params: null, description: 'Tanya jawab dengan ChatGPT; field opsional dapat dilihat di Docs' }
});

function chooseText(payload) {
  const values = [
    payload?.answer, payload?.response, payload?.text, payload?.output_text, payload?.message,
    payload?.result?.answer, payload?.result?.response, payload?.result?.text,
    payload?.data?.answer, payload?.data?.response, payload?.data?.text, payload?.data?.result,
    payload?.choices?.[0]?.message?.content, payload?.choices?.[0]?.text
  ];
  const result = values.find(value => typeof value === 'string' && value.trim());
  return result ? result.trim() : '';
}

async function bodyText(response) {
  try { return (await response.text()).trim(); } catch { return ''; }
}

export async function requestRinAIEndpoint(endpointName, parameters, options = {}) {
  const endpoint = RIN_AI_ENDPOINTS[String(endpointName || '').toLowerCase()];
  if (!endpoint) throw new Error(`Endpoint AI belum ada di daftar screenshot: ${Object.keys(RIN_AI_ENDPOINTS).join(', ')}.`);
  const values = parameters && typeof parameters === 'object' && !Array.isArray(parameters) ? parameters : {};
  if (!Object.keys(values).length) throw new Error(`Endpoint ${endpoint.path} menampilkan ${endpoint.params ?? 'beberapa'} parameter. Masukkan nama parameter persis seperti yang terlihat pada formulir GET: key=value.`);
  if (Number.isInteger(endpoint.params) && Object.keys(values).length !== endpoint.params) {
    throw new Error(`Endpoint ${endpoint.path} membutuhkan tepat ${endpoint.params} parameter sesuai dokumentasi; yang diterima ${Object.keys(values).length}. Gunakan nama field dari formulir GET dan format key=value.`);
  }
  const base = String(options.baseUrl || process.env.RIN_API_BASE_URL || BASE).trim().replace(/\/+$/, '');
  let url;
  try { url = new URL(endpoint.path, `${new URL(base).origin}/`); }
  catch { throw new Error('RIN_API_BASE_URL bukan URL yang valid.'); }
  for (const [key, value] of Object.entries(values)) {
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(key)) throw new Error(`Nama parameter AI tidak valid: ${key}`);
    if (value === undefined || value === null || String(value).trim() === '') throw new Error(`Nilai parameter AI "${key}" kosong.`);
    url.searchParams.set(key, String(value));
  }
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new Error('Fetch tidak tersedia di runtime Node.js.');
  const response = await fetchImpl(url.toString(), {
    method: 'GET', headers: { Accept: 'application/json, text/plain;q=0.9, image/*;q=0.8', 'User-Agent': 'Xeryuu-MD/18.0' },
    signal: AbortSignal.timeout(options.timeoutMs || 60000)
  });
  if (!response.ok) {
    const detail = (await bodyText(response)).slice(0, 240);
    throw new Error(`Rin AI ${endpoint.path} HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();
  if (contentType.startsWith('image/')) {
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length < 12 || buffer.length > 18 * 1024 * 1024) throw new Error('Output gambar AI kosong atau melebihi 18 MiB.');
    return { type: 'image', buffer, endpoint: endpoint.path };
  }
  const raw = await bodyText(response);
  let payload;
  try { payload = JSON.parse(raw); } catch { payload = null; }
  if (payload?.status === false || payload?.success === false) {
    throw new Error(`Rin AI ${endpoint.path}: ${String(payload?.message || payload?.error || 'API menyatakan gagal').slice(0, 240)}`);
  }
  const answer = chooseText(payload) || (raw && payload === null ? raw : '');
  if (!answer) throw new Error(`Rin AI ${endpoint.path} merespons tanpa teks yang dikenali.`);
  return { type: 'text', text: answer.slice(0, 12000), endpoint: endpoint.path };
}

export { parseCanvasParameters as parseRinAIParameters };
export default { RIN_AI_ENDPOINTS, requestRinAIEndpoint };
