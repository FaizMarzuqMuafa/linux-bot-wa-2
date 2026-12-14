import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { ClaudeHaiku } from '../../legacy/lib/scrape/claude.js';
import { askXeryuuTextAI } from '../../library/aiChatService.js';
import { askRinTextAI } from '../../library/rinAiClient.js';

export default withAIImageSupport({
  name: "claude",
  commands: ['claude'],
  async execute(context = {}) {
    const prompt = String(context.text || '').trim();
    const reply = context.replyV1 || context.reply;
    if (!prompt) {
      if (typeof reply === 'function') await reply(`Masukkan pertanyaan.\nContoh: ${context.prefix || '.'}claude jelaskan apa itu JavaScript`);
      return true;
    }
    if (typeof reply === 'function') await reply('⏳ Claude sedang memproses pertanyaanmu...');
    try {
      let answer = '';
      try {
        const result = await ClaudeHaiku(prompt);
        if (!result?.status || !String(result.answer || '').trim()) throw new Error(result?.error || `HTTP ${result?.code || 'unknown'}`);
        answer = String(result.answer).trim();
      } catch (primaryError) {
        console.warn('[XERYUU CLAUDE] provider utama gagal, mencoba Rin API lalu Groq:', primaryError?.message || primaryError);
        try {
          answer = await askRinTextAI(prompt, { providerName: 'claude', systemPrompt: 'Jawab dengan jelas dan akurat dalam bahasa yang digunakan pengguna.' }) || '';
        } catch (rinError) {
          console.warn('[XERYUU CLAUDE] Rin API fallback gagal, mencoba Groq:', rinError?.message || rinError);
        }
        if (!answer) answer = await askXeryuuTextAI(prompt, { systemPrompt: 'Jawab dengan jelas dan akurat dalam bahasa yang digunakan pengguna.', skipRinFallback: true });
      }
      if (!answer) throw new Error('Claude dan fallback AI tidak menghasilkan jawaban.');
      if (typeof reply === 'function') await reply(answer);
    } catch (error) {
      console.error('[XERYUU CLAUDE]', error?.stack || error);
      if (typeof reply === 'function') await reply(`❌ Claude dan fallback AI gagal: ${error?.message || error}`);
    }
    return true;
  }
});
