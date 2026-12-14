import { askRinTextAI } from './rinAiClient.js';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'openai/gpt-oss-120b';
const XERYUU_AI_STYLE = [
  'Gunakan gaya ngobrol yang santai, gaul sewajarnya, natural, dan tidak kaku.',
  'Ikuti bahasa pengguna dan utamakan Bahasa Indonesia sehari-hari; jangan memaksakan slang atau emoji.',
  'Jangan membuat tabel Markdown, tabel ASCII, atau fake table. Pakai paragraf atau daftar poin.',
  'Tetap akurat, akui kalau tidak tahu, dan jangan mengarang sumber atau hasil tindakan.'
].join(' ');

export async function askXeryuuTextAI(prompt, options = {}) {
  const text = String(prompt ?? '').trim();
  if (!text) throw new Error('Prompt AI kosong.');
  const apiKey = String(process.env.GROQ_API_KEY || globalThis.groqApiKey || '').trim();
  const timeoutMs = Math.max(1000, Math.min(Number(options.timeoutMs) || 45000, 90000));
  const style = typeof options.style === 'string' && options.style.trim() ? options.style.trim() : XERYUU_AI_STYLE;
  let groqError;
  try {
    if (!apiKey) throw new Error('GROQ_API_KEY belum diatur di Environment Pterodactyl/settings.js.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: String(process.env.XERYUU_GROQ_MODEL || GROQ_MODEL).trim(),
          messages: [
            { role: 'system', content: `${String(options.systemPrompt || 'Kamu adalah asisten AI Xeryuu. Jawab dengan jelas dan akurat.')}\n\n${style}` },
            ...(Array.isArray(options.history) ? options.history.filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string').slice(-12) : []),
            { role: 'user', content: text }
          ],
          temperature: Number.isFinite(options.temperature) ? options.temperature : 0.7,
          max_completion_tokens: Math.max(128, Math.min(Number(options.maxTokens) || 2048, 8192))
        }),
        signal: controller.signal
      });
      const raw = await response.text();
      let payload;
      try { payload = JSON.parse(raw); } catch { throw new Error(`Groq merespons non-JSON (HTTP ${response.status}).`); }
      if (!response.ok) throw new Error(payload?.error?.message || `Groq gagal (HTTP ${response.status}).`);
      const answer = String(payload?.choices?.[0]?.message?.content || '').trim();
      if (!answer) throw new Error('Respons Groq kosong.');
      return answer;
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    groqError = error;
  }

  if (!options.skipRinFallback) {
    try {
      const rinAnswer = await askRinTextAI(text, {
        providerName: options.providerName || 'default',
        systemPrompt: `${String(options.systemPrompt || 'Kamu adalah asisten AI Xeryuu.')}\n\n${style}`,
        timeoutMs: Math.min(timeoutMs, 30000)
      });
      if (rinAnswer) return rinAnswer;
    } catch (rinError) {
      console.warn('[XERYUU AI] Groq dan fallback Rin gagal:', groqError?.message || groqError, '|', rinError?.message || rinError);
    }
  }
  throw groqError;
}

export function extractAIText(payload) {
  const candidate = payload?.result ?? payload?.data?.result ?? payload?.data?.answer ?? payload?.data?.response ?? payload?.answer ?? payload?.response ?? payload?.message;
  return typeof candidate === 'string' ? candidate.trim() : '';
}

export default { askXeryuuTextAI, extractAIText };
