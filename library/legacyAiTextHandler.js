import { askXeryuuTextAI, extractAIText } from './aiChatService.js';
import { askRinTextAI } from './rinAiClient.js';

function commandName(name, command) {
  const raw = String(name || (Array.isArray(command) ? command[0] : command) || 'default');
  return raw.replace(/\s+AI$/i, '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

function timeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

export function createLegacyTextAIHandler({
  name, command, help, example, url, systemPrompt, transformResponse, limit = true
}) {
  if (typeof url !== 'function') throw new TypeError(`AI text handler ${name || command} membutuhkan url(prompt).`);
  const handler = async (m, { conn, text, usedPrefix, command: usedCommand }) => {
    const prompt = String(text || '').trim();
    if (!prompt) return m.reply(`Contoh: ${usedPrefix || '.'}${usedCommand || name} ${example || 'Halo'}`);
    try { if (typeof m.react === 'function') await m.react('⏳'); } catch {}
    let providerFailure = null;
    try {
      let answer = '';
      try {
        const timed = timeoutSignal(35000);
        try {
          const response = await fetch(url(prompt), { headers: { Accept: 'application/json' }, signal: timed.signal });
          const raw = await response.text();
          let payload;
          try { payload = JSON.parse(raw); }
          catch { throw new Error(`API utama mengembalikan non-JSON (HTTP ${response.status}).`); }
          if (!response.ok || payload?.status === false || payload?.success === false) {
            throw new Error(payload?.message || payload?.error || `API utama gagal (HTTP ${response.status}).`);
          }
          answer = typeof transformResponse === 'function' ? String(transformResponse(payload) || '').trim() : extractAIText(payload);
          if (!answer) throw new Error('API utama tidak memberikan jawaban teks.');
        } finally { timed.clear(); }
      } catch (error) {
        providerFailure = error;
        console.warn(`[${String(name || 'AI').toUpperCase()}] Provider utama gagal; mencoba fallback Rin API jika dikonfigurasi:`, error?.message || error);
        try {
          answer = await askRinTextAI(prompt, { providerName: commandName(name, command), systemPrompt });
        } catch (rinError) {
          console.warn(`[${String(name || 'AI').toUpperCase()}] Fallback Rin API gagal; mencoba Groq:`, rinError?.message || rinError);
        }
        if (!answer) answer = await askXeryuuTextAI(prompt, { systemPrompt, skipRinFallback: true });
      }
      if (!answer) throw new Error('Jawaban AI kosong.');
      await conn.sendMessage(m.chat, { text: answer }, { quoted: m });
      try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
    } catch (error) {
      const detail = String(error?.message || error || 'kesalahan tidak diketahui').slice(0, 260);
      console.error(`[${String(name || 'AI').toUpperCase()} ERROR]`, error?.stack || error);
      try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
      await m.reply(`❌ ${name || 'AI'} gagal menjawab. ${detail}${providerFailure ? ` (Provider utama: ${String(providerFailure.message || providerFailure).slice(0, 120)})` : ''}`);
    }
  };
  handler.help = Array.isArray(help) ? help : [help || String(name || 'ai')];
  handler.tags = ['ai'];
  handler.command = command;
  handler.limit = limit;
  return handler;
}

export default createLegacyTextAIHandler;
