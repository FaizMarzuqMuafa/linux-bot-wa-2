import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Jeeves AI',
  command: /^jeeves$/i,
  help: ['jeeves <pertanyaan>'],
  example: 'Bantu buat rencana belajar',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/jeeves-ai?prompt=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten pribadi yang sopan dan praktis. Beri jawaban terstruktur namun tidak berlebihan.',
});
