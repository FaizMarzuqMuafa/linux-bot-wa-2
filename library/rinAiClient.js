function envName(prefix, providerName) {
  const key = String(providerName || 'default').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return `${prefix}_${key}`;
}

function configuredUrl(providerName) {
  const specific = String(process.env[envName('RIN_AI_ENDPOINT', providerName)] || '').trim();
  const common = String(process.env.RIN_AI_FALLBACK_URL || '').trim();
  return specific || common;
}

function extractAnswer(payload) {
  const candidates = [
    payload?.result?.text,
    payload?.result?.answer,
    payload?.result?.response,
    payload?.data?.result?.text,
    payload?.data?.result,
    payload?.data?.answer,
    payload?.data?.response,
    payload?.choices?.[0]?.message?.content,
    payload?.choices?.[0]?.text,
    payload?.answer,
    payload?.response,
    payload?.output_text,
    payload?.message,
    payload?.result
  ];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export async function askRinTextAI(prompt, options = {}) {
  const text = String(prompt ?? '').trim();
  if (!text) throw new Error('Prompt Rin AI kosong.');
  const providerName = String(options.providerName || 'default');
  const endpoint = configuredUrl(providerName);
  if (!endpoint) return null;

  let parsed;
  try { parsed = new URL(endpoint); }
  catch { throw new Error(`URL Rin AI untuk ${providerName} tidak valid.`); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('URL Rin AI harus menggunakan HTTP/HTTPS.');

  const methodName = envName('RIN_AI_METHOD', providerName);
  const method = String(process.env[methodName] || process.env.RIN_AI_FALLBACK_METHOD || 'GET').trim().toUpperCase();
  if (!['GET', 'POST'].includes(method)) throw new Error(`Metode ${methodName} hanya boleh GET atau POST.`);
  const promptParam = String(process.env[envName('RIN_AI_PROMPT_PARAM', providerName)] || process.env.RIN_AI_FALLBACK_PROMPT_PARAM || 'text').trim();
  if (!/^[A-Za-z0-9_.-]{1,64}$/.test(promptParam)) throw new Error('Nama parameter prompt Rin AI tidak valid.');

  let requestUrl = endpoint;
  let body;
  const styleGuide = 'Balas dengan gaya santai, gaul sewajarnya, dan natural. Ikuti bahasa pengguna; utamakan Bahasa Indonesia sehari-hari. Jangan membuat tabel Markdown/ASCII atau fake table; gunakan paragraf atau daftar poin. Tetap akurat dan jangan mengarang.';
  const systemPrompt = [String(options.systemPrompt || ''), styleGuide].filter(Boolean).join('\n\n');
  if (endpoint.includes('{prompt}')) {
    requestUrl = endpoint.replaceAll('{prompt}', encodeURIComponent(`${styleGuide}\n\n${text}`));
  } else if (method === 'GET') {
    parsed.searchParams.set(promptParam, `${styleGuide}\n\n${text}`);
    requestUrl = parsed.toString();
  } else {
    body = JSON.stringify({ [promptParam]: text, prompt: text, text, ...(systemPrompt ? { system: systemPrompt } : {}) });
  }

  const timeoutMs = Math.max(1000, Math.min(Number(options.timeoutMs) || 25000, 60000));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = { Accept: 'application/json, text/plain;q=0.9', ...(body ? { 'Content-Type': 'application/json' } : {}) };
    const apiKey = String(process.env.RIN_AI_API_KEY || '').trim();
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const response = await fetch(requestUrl, { method, headers, ...(body ? { body } : {}), signal: controller.signal });
    const raw = await response.text();
    let payload;
    try { payload = JSON.parse(raw); } catch { payload = null; }
    if (!response.ok || payload?.status === false || payload?.success === false) {
      const detail = payload?.message || payload?.error?.message || payload?.error || response.statusText || 'respons gagal';
      throw new Error(`Rin AI HTTP ${response.status}: ${String(detail).slice(0, 180)}`);
    }
    const answer = extractAnswer(payload) || (payload === null && /^text\/plain/i.test(response.headers.get('content-type') || '') ? raw.trim() : '');
    if (!answer) throw new Error('Endpoint Rin AI merespons sukses tetapi format jawaban tidak dikenali.');
    return answer;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(`Rin AI timeout setelah ${Math.ceil(timeoutMs / 1000)} detik.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export function hasRinAIEndpoint(providerName = 'default') {
  return Boolean(configuredUrl(providerName));
}

export default { askRinTextAI, hasRinAIEndpoint };
