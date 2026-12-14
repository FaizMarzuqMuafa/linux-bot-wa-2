import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { askXeryuuTextAI } from '../../library/aiChatService.js';

export default withAIImageSupport({
  name: 'chatgpt',
  commands: ['chatgpt'],
  async execute(context = {}) {
    const reply = context.replyV1 || context.reply;
    const m = context.m;
    const text = String(context.text || '').trim();
    const quotedText = String(m?.quoted?.text || m?.quoted?.caption || '').trim();
    if (!text && !quotedText) {
      if (typeof reply === 'function') await reply(`⚠️ Masukkan pertanyaan!\n\nContoh: ${(context.prefix || '.') }chatgpt jelaskan tentang JavaScript\n\nBisa juga reply pesan lalu ketik ${(context.prefix || '.')}chatgpt jelaskan lebih detail`);
      return true;
    }
    const prompt = m?.quoted && quotedText
      ? (text ? `Pesan sebelumnya:\n${quotedText}\n\nPertanyaan user:\n${text}` : quotedText)
      : text;
    if (typeof reply === 'function') await reply('⏳ Sedang memproses pertanyaanmu...');
    try { if (typeof m?.react === 'function') await m.react('⏳'); } catch {}

    const failures = [];
    let answer = '';
    try {
      answer = await askXeryuuTextAI(prompt, {
        systemPrompt: 'Nama kamu Xeryuu AI. Jawab santai, jelas, akurat, utamanya Bahasa Indonesia. Sesuaikan panjang jawaban dengan pertanyaan. Untuk coding, tetap profesional. Jangan mengarang hasil eksekusi atau mengaku melakukan tindakan yang belum dilakukan.',
        maxTokens: 4096,
        timeoutMs: 45000,
        providerName: 'chatgpt'
      });
    } catch (primaryError) {
      failures.push(`AI utama/fallback: ${primaryError?.message || primaryError}`);
      console.warn('[XERYUU CHATGPT ERROR]', primaryError?.message || primaryError);
    }

    if (!answer) {
      console.error('[XERYUU CHATGPT ERROR]', failures.join(' | '));
      if (typeof reply === 'function') await reply(`❌ ChatGPT gagal menjawab.\n${failures.join('\n').slice(0, 450)}\n\nAtur RIN_AI_ENDPOINT_CHATGPT dengan URL endpoint AI lengkap dari dokumentasi Rin API untuk mengaktifkan fallback.`);
      try { if (typeof m?.react === 'function') await m.react('❌'); } catch {}
      return true;
    }
    if (typeof reply === 'function') await reply(answer);
    try { if (typeof m?.react === 'function') await m.react('✨'); } catch {}
    return true;
  }
});
