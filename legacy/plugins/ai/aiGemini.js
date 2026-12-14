import { askXeryuuTextAI } from '../../../library/aiChatService.js';
import { askRinTextAI } from '../../../library/rinAiClient.js';

const handler = async (m, { conn, text, command, usedPrefix }) => {
  const rawPrompt = String(text || '').trim();
  const prompt = rawPrompt ? `Gaya jawaban: santai, gaul sewajarnya, natural, ikuti bahasa pengguna, jangan terlalu formal. Jangan pakai tabel Markdown/ASCII atau fake table.\n\nPertanyaan: ${rawPrompt}` : '';
  if (!prompt) return m.reply(`❀ *Gemini AI*\n\nContoh: ${usedPrefix || '.'}${command || 'gemini'} buatkan kode JavaScript sederhana`);
  try { if (typeof m.react === 'function') await m.react('⏳'); } catch {}
  let endpointError;
  try {
    const url = `https://api.zavedya.id/v1/ai/gemini?prompt=${encodeURIComponent(prompt)}&model=${encodeURIComponent(process.env.XERYUU_GEMINI_MODEL || 'gemini-2.5-flash')}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(45000), headers: { Accept: 'application/json' } });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch { throw new Error(`Provider Gemini mengembalikan non-JSON (HTTP ${response.status}).`); }
    if (!response.ok || data?.status === false) throw new Error(data?.message || data?.error || `Provider Gemini gagal (HTTP ${response.status}).`);
    const answerValue = data?.data?.text ?? data?.data?.result ?? data?.data ?? data?.result ?? data?.message ?? data?.reply;
    const answer = typeof answerValue === 'string' ? answerValue.trim() : '';
    if (!answer) throw new Error('Provider Gemini tidak mengembalikan jawaban teks.');
    await conn.sendMessage(m.chat, { text: answer }, { quoted: m });
    try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
  } catch (error) {
    endpointError = error;
    try {
      let answer = '';
      try {
        answer = await askRinTextAI(prompt, { providerName: 'gemini', systemPrompt: 'Kamu adalah asisten percakapan bernama Gemini. Jawab santai, gaul sewajarnya, natural, dan akurat dalam bahasa pengguna. Jangan pakai tabel Markdown/ASCII atau fake table.' }) || '';
      } catch (rinError) {
        console.warn('[GEMINI AI] Rin API fallback gagal; mencoba Groq:', rinError?.message || rinError);
      }
      if (!answer) answer = await askXeryuuTextAI(prompt, { providerName: 'gemini', systemPrompt: 'Kamu adalah asisten percakapan bernama Gemini. Jawab santai, gaul sewajarnya, natural, dan akurat dalam bahasa pengguna. Jangan pakai tabel Markdown/ASCII atau fake table.', skipRinFallback: true });
      await conn.sendMessage(m.chat, { text: answer }, { quoted: m });
      try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
    } catch (fallbackError) {
      console.error('[GEMINI AI ERROR]', endpointError?.stack || endpointError, fallbackError?.stack || fallbackError);
      try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
      await m.reply(`❌ Gemini gagal menjawab: ${String(fallbackError?.message || fallbackError).slice(0, 220)} (provider utama: ${String(endpointError?.message || endpointError).slice(0, 120)})`);
    }
  }
};

handler.help = ['gemini <text>'];
handler.tags = ['ai'];
handler.command = /^(gemini|gem|gai)$/i;
handler.limit = true;
export default handler;
