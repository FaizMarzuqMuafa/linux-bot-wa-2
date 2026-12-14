import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'PowerBrain AI',
  command: /^powerbrain$/i,
  help: ['powerbrain <pertanyaan>'],
  example: 'Jelaskan kecerdasan buatan',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/powerbrain-ai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Kamu adalah asisten penalaran. Jelaskan langkah berpikir secara ringkas dan berikan kesimpulan yang bisa diperiksa.',
});
