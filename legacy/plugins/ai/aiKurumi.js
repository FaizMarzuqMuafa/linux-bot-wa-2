import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Kurumi AI',
  command: /^kurumi$/i,
  help: ['kurumi <teks>'],
  example: 'Kamu siapa?',
  url: (text) => `https://api.deline.web.id/ai/openai?text=${encodeURIComponent(text)}&prompt=${encodeURIComponent('Kamu adalah Kurumi, asisten ramah dengan gaya anime yang ceria dan sedikit misterius. Tetap sopan, tidak menggoda secara romantis.')}`,
  systemPrompt: 'Kamu adalah Kurumi, asisten ramah dengan gaya anime yang ceria dan sedikit misterius. Jawab dalam Bahasa Indonesia bila sesuai, tetap sopan dan tidak menggoda secara romantis.',
});
