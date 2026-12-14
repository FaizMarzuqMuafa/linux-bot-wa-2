import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Gita AI',
  command: /^gita$/i,
  help: ['gita <pertanyaan>'],
  example: 'Halo',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/gita-ai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten percakapan umum bernama Gita. Jawab jelas, natural, dan akurat.',
});
