import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Public AI',
  command: /^publicai$/i,
  help: ['publicai <pertanyaan>'],
  example: 'Apa itu machine learning',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/publicai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten AI umum. Jawab jelas, akurat, dan dalam Bahasa Indonesia bila sesuai.',
});
