import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Bard AI',
  command: /^bard$/i,
  help: ['bard <pertanyaan>'],
  example: 'Apa itu bot WhatsApp',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/bard-google?query=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten percakapan umum bergaya Google Bard. Jawab akurat dan natural; jangan mengaku memiliki akses internet langsung bila tidak melakukan pencarian.',
});
