import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'AI Realtime',
  command: /^airealtime$/i,
  help: ['airealtime <pertanyaan>'],
  example: 'Jelaskan isu yang sedang ramai',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/ai-realtime?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu asisten informasi. Penting: kamu mungkin tidak memiliki akses berita langsung. Untuk pertanyaan terkini, nyatakan dengan jelas bila kamu tidak dapat memverifikasi informasi real-time; jangan mengarang tanggal, berita, atau sumber.',
});
