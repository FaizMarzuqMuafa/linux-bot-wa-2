import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { askRinTextAI } from '../../library/rinAiClient.js';
import { askXeryuuTextAI, extractAIText } from '../../library/aiChatService.js';

function primaryBase() { return String(process.env.XERYUU_API_DELINE || 'https://api.deline.web.id').replace(/\/+$/, ''); }

async function askPrimaryCopilot(prompt) {
  const url = `${primaryBase()}/ai/copilot-think?text=${encodeURIComponent(prompt)}`;
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(25000) });
  const raw = await response.text();
  let payload;
  try { payload = JSON.parse(raw); } catch { throw new Error(`Provider Copilot mengembalikan non-JSON (HTTP ${response.status}).`); }
  if (!response.ok || payload?.status === false || payload?.success === false) {
    throw new Error(String(payload?.message || payload?.error || `Provider Copilot HTTP ${response.status}`).slice(0, 180));
  }
  const answer = String(payload?.result?.text ?? payload?.data?.result?.text ?? extractAIText(payload) ?? '').trim();
  if (!answer) throw new Error('Provider Copilot tidak mengembalikan jawaban teks.');
  return answer;
}

export default withAIImageSupport({
  name: 'ai-copilotthink',
  commands: ['copilotthink'],
  async execute(context = {}) {
    const prompt = String(context.text || '').trim();
    const reply = context.replyV1 || context.reply;
    const m = context.m;
    if (!prompt) {
      if (typeof reply === 'function') await reply(`Contoh penggunaan:\n${context.prefix || '.'}copilotthink Siapa presiden Indonesia sekarang?`);
      return true;
    }
    try { if (typeof m?.react === 'function') await m.react('⏳'); } catch {}

    const failures = [];
    let answer = '';
    try {
      answer = await askPrimaryCopilot(prompt);
    } catch (error) {
      failures.push(`Copilot: ${error?.message || error}`);
      console.warn('[XERYUU COPILOTTHINK] Provider utama gagal:', error?.message || error);
    }

    if (!answer) {
      try {
        answer = await askRinTextAI(prompt, {
          providerName: 'copilotthink',
          systemPrompt: 'Jawab dengan jelas dan akurat dalam bahasa yang digunakan pengguna.',
          timeoutMs: 25000
        }) || '';
        if (!answer) failures.push('Rin API: endpoint AI belum dikonfigurasi.');
      } catch (error) {
        failures.push(`Rin API: ${error?.message || error}`);
        console.warn('[XERYUU COPILOTTHINK] Rin API fallback gagal:', error?.message || error);
      }
    }

    if (!answer) {
      try {
        answer = await askXeryuuTextAI(prompt, {
          systemPrompt: 'Jawab sebagai Copilot Think: analitis, jelas, berikan kesimpulan yang dapat diperiksa, dan gunakan Bahasa Indonesia bila sesuai.',
          timeoutMs: 35000,
          skipRinFallback: true
        });
      } catch (error) {
        failures.push(`Groq: ${error?.message || error}`);
      }
    }

    if (answer) {
      if (typeof reply === 'function') await reply(answer);
      try { if (typeof m?.react === 'function') await m.react('✨'); } catch {}
    } else {
      console.error('[XERYUU COPILOTTHINK] Semua provider gagal:', failures.join(' | '));
      if (typeof reply === 'function') {
        await reply(`❌ Copilot Think gagal menjawab.\n${failures.slice(0, 3).join('\n').slice(0, 500)}\n\nUntuk mengaktifkan fallback Rin AI, isi RIN_AI_ENDPOINT_COPILOTTHINK dengan URL endpoint AI lengkap dari dokumentasi Rin API.`);
      }
      try { if (typeof m?.react === 'function') await m.react('❌'); } catch {}
    }
    return true;
  }
});
