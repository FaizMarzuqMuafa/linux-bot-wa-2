import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Dolphin AI',
  command: /^dolphin$/i,
  help: ['dolphin <pertanyaan>'],
  example: 'Jelaskan JavaScript',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/dolphin-ai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten percakapan umum. Jawab jelas, natural, dan aman dalam Bahasa Indonesia bila cocok.',
});
