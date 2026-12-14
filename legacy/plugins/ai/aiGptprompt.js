import { askXeryuuTextAI } from '../../../library/aiChatService.js';

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const input = String(text || '').trim();
  if (!input) return m.reply(`Contoh: ${usedPrefix || '.'}${command || 'gptprompt'} Seolah kamu guru JavaScript | Jelaskan variabel`);
  const splitAt = input.indexOf('|');
  if (splitAt < 0) return m.reply(`Format: ${usedPrefix || '.'}${command || 'gptprompt'} Persona | Pertanyaan`);
  const persona = input.slice(0, splitAt).trim();
  const question = input.slice(splitAt + 1).trim();
  if (!persona || !question) return m.reply(`Format: ${usedPrefix || '.'}${command || 'gptprompt'} Persona | Pertanyaan`);
  try { if (typeof m.react === 'function') await m.react('⏳'); } catch {}
  let endpointError;
  try {
    const base = String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '');
    const response = await fetch(`${base}/faa/gpt-promt?prompt=${encodeURIComponent(persona)}&text=${encodeURIComponent(question)}`, { signal: AbortSignal.timeout(35000), headers: { Accept: 'application/json' } });
    const raw = await response.text();
    let payload;
    try { payload = JSON.parse(raw); } catch { throw new Error(`Provider utama mengembalikan non-JSON (HTTP ${response.status}).`); }
    if (!response.ok || payload?.status === false) throw new Error(payload?.message || payload?.error || `Provider utama gagal (HTTP ${response.status}).`);
    const answer = String(payload?.result ?? payload?.data?.result ?? payload?.response ?? '').trim();
    if (!answer) throw new Error('Provider utama tidak mengembalikan jawaban.');
    await conn.sendMessage(m.chat, { text: answer }, { quoted: m });
    try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
  } catch (error) {
    endpointError = error;
    try {
      const answer = await askXeryuuTextAI(question, { providerName: 'gptprompt', systemPrompt: `Jawab sebagai persona yang diminta pengguna: ${persona}. Ikuti permintaan persona secara wajar, tetap akurat, dan jangan mengarang fakta.` });
      await conn.sendMessage(m.chat, { text: answer }, { quoted: m });
      try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
    } catch (fallbackError) {
      console.error('[GPTPROMPT ERROR]', endpointError?.stack || endpointError, fallbackError?.stack || fallbackError);
      try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
      await m.reply(`❌ GPT Prompt gagal: ${String(fallbackError?.message || fallbackError).slice(0, 200)} (provider utama: ${String(endpointError?.message || endpointError).slice(0, 120)})`);
    }
  }
};

handler.help = ['gptprompt <persona> | <pertanyaan>'];
handler.tags = ['ai'];
handler.command = /^gptprompt$/i;
handler.limit = true;
export default handler;
