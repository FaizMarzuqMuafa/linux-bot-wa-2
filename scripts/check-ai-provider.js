#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIMEOUT_MS = 18000;
const results = [];

function safeHost(value) {
  try { return new URL(value).host; } catch { return 'endpoint'; }
}
function readLocalGroqKey() {
  const sourcePath = path.join(ROOT, 'settings.js');
  try {
    const source = fs.readFileSync(sourcePath, 'utf8');
    const match = source.match(/[\"']groqApiKey[\"']\s*:\s*(\"(?:\\.|[^\"\\])*\")/);
    if (!match) return '';
    try { return String(JSON.parse(match[1]) || '').trim(); } catch { return ''; }
  } catch {
    return '';
  }
}
function errorSummary(error) {
  const code = String(error?.cause?.code || error?.code || '');
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return 'DNS gagal (' + code + ')';
  if (code === 'ECONNREFUSED') return 'koneksi ditolak (ECONNREFUSED)';
  if (code === 'ECONNRESET') return 'koneksi diputus (ECONNRESET)';
  if (code === 'ETIMEDOUT' || code === 'ECONNABORTED' || error?.name === 'AbortError') return 'timeout';
  return String(error?.message || 'error tidak diketahui').replace(/https?:\/\/\S+/g, '[URL]').slice(0, 180);
}
async function request(url, init = {}, timeoutMs = TIMEOUT_MS) {
  return await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
}
async function checkGroq() {
  const key = String(process.env.GROQ_API_KEY || readLocalGroqKey() || '').trim();
  if (!key) return { name: 'Groq (AI teks)', status: 'SKIP', detail: 'GROQ_API_KEY tidak tersedia.' };
  const model = String(process.env.XERYUU_GROQ_MODEL || 'openai/gpt-oss-120b').trim();
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  try {
    const response = await request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Balas hanya: OK' }], max_completion_tokens: 24, temperature: 0 })
    });
    const raw = await response.text();
    let data = null; try { data = JSON.parse(raw); } catch {}
    if (!response.ok) return { name: 'Groq (AI teks)', status: 'FAIL', detail: 'HTTP ' + response.status + ' di ' + safeHost(url) + ': ' + String(data?.error?.message || response.statusText || 'respons gagal').slice(0, 130) };
    const answer = String(data?.choices?.[0]?.message?.content || '').trim();
    if (!answer) return { name: 'Groq (AI teks)', status: 'FAIL', detail: 'HTTP berhasil, tetapi model tidak mengembalikan teks.' };
    return { name: 'Groq (AI teks)', status: 'PASS', detail: 'HTTP ' + response.status + ', model ' + model + ', jawaban diterima.' };
  } catch (error) { return { name: 'Groq (AI teks)', status: 'FAIL', detail: errorSummary(error) }; }
}
async function checkFAA() {
  const base = String(process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '');
  const url = base + '/faa/ai-hyper?text=' + encodeURIComponent('Balas hanya dengan OK');
  try {
    const response = await request(url, { headers: { Accept: 'application/json' } });
    const raw = await response.text();
    let data = null; try { data = JSON.parse(raw); } catch {}
    const answer = data?.result ?? data?.data?.result ?? data?.data ?? data?.response ?? data?.answer;
    if (!response.ok || data?.status === false || data?.success === false) return { name: 'FAA (AI teks fallback)', status: 'FAIL', detail: 'HTTP ' + response.status + ' di ' + safeHost(base) + ': ' + String(data?.message || data?.error || response.statusText || 'respons gagal').slice(0, 130) };
    if (typeof answer !== 'string' || !answer.trim()) return { name: 'FAA (AI teks fallback)', status: 'FAIL', detail: 'Respons HTTP ' + response.status + ', tetapi format/jawaban tidak sesuai.' };
    return { name: 'FAA (AI teks fallback)', status: 'PASS', detail: 'HTTP ' + response.status + ', jawaban diterima.' };
  } catch (error) { return { name: 'FAA (AI teks fallback)', status: 'FAIL', detail: errorSummary(error) }; }
}
async function checkOpenRouter() {
  const key = String(process.env.OPENROUTER_API_KEY || '').trim();
  if (!key) return { name: 'OpenRouter (opsional)', status: 'SKIP', detail: 'OPENROUTER_API_KEY belum disediakan lewat environment.' };
  const model = String(process.env.XERYUU_OPENROUTER_MODEL || 'openai/gpt-4o-mini').trim();
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  try {
    const response = await request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, 'HTTP-Referer': 'https://xeryuu.local', 'X-Title': 'Xeryuu-MD diagnostics' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Balas hanya: OK' }], max_tokens: 24, temperature: 0 })
    });
    const raw = await response.text(); let data = null; try { data = JSON.parse(raw); } catch {}
    if (!response.ok) return { name: 'OpenRouter (opsional)', status: 'FAIL', detail: 'HTTP ' + response.status + ': ' + String(data?.error?.message || response.statusText || 'respons gagal').slice(0, 130) };
    const answer = String(data?.choices?.[0]?.message?.content || '').trim();
    if (!answer) return { name: 'OpenRouter (opsional)', status: 'FAIL', detail: 'HTTP berhasil, tetapi jawaban teks kosong.' };
    return { name: 'OpenRouter (opsional)', status: 'PASS', detail: 'HTTP ' + response.status + ', model ' + model + ', jawaban diterima.' };
  } catch (error) { return { name: 'OpenRouter (opsional)', status: 'FAIL', detail: errorSummary(error) }; }
}
async function checkFAAImage() {
  const imageUrl = String(process.env.XERYUU_AI_TEST_IMAGE_URL || '').trim();
  const imageCommand = String(process.env.XERYUU_AI_TEST_IMAGE_COMMAND || 'hijabkan').toLowerCase();
  if (!imageUrl) return { name: 'FAA (AI gambar ' + imageCommand + ')', status: 'SKIP', detail: 'Set XERYUU_AI_TEST_IMAGE_URL ke URL gambar publik untuk menguji endpoint gambar.' };
  try { const parsed = new URL(imageUrl); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('URL gambar harus HTTP/HTTPS.'); }
  catch (error) { return { name: 'FAA (AI gambar ' + imageCommand + ')', status: 'FAIL', detail: error.message }; }
  const base = String(process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '');
  if (!/^[a-z0-9-]+$/.test(imageCommand)) return { name: 'FAA (AI gambar)', status: 'FAIL', detail: 'XERYUU_AI_TEST_IMAGE_COMMAND tidak valid.' };
  const url = base + '/faa/' + imageCommand + '?url=' + encodeURIComponent(imageUrl);
  try {
    const response = await request(url, { headers: { Accept: 'image/*,application/octet-stream' } }, 35000);
    const type = String(response.headers.get('content-type') || '').toLowerCase();
    const bytes = new Uint8Array(await response.arrayBuffer());
    const imageMagic = (bytes[0] === 0xff && bytes[1] === 0xd8) || (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) || (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50);
    if (!response.ok || !(type.startsWith('image/') || imageMagic)) return { name: 'FAA (AI gambar ' + imageCommand + ')', status: 'FAIL', detail: 'HTTP ' + response.status + ', content-type ' + (type || 'tidak ada') + ', respons bukan gambar.' };
    return { name: 'FAA (AI gambar ' + imageCommand + ')', status: 'PASS', detail: 'HTTP ' + response.status + ', gambar diterima (' + bytes.length + ' byte, ' + (type || 'format gambar terdeteksi') + ').' };
  } catch (error) { return { name: 'FAA (AI gambar ' + imageCommand + ')', status: 'FAIL', detail: errorSummary(error) }; }
}

console.log('Xeryuu-MD • Diagnostik provider AI');
console.log('Tidak ada API key yang akan dicetak. Tes ini mengirim prompt uji pendek ke provider aktif.\n');
results.push(await checkGroq());
results.push(await checkFAA());
results.push(await checkOpenRouter());
results.push(await checkFAAImage());
for (const result of results) console.log('[' + result.status + '] ' + result.name + ' — ' + result.detail);
const failures = results.filter(item => item.status === 'FAIL');
if (failures.length) process.exitCode = 1;
