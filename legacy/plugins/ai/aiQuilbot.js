import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'QuillBot AI',
  command: /^quillbot$/i,
  help: ['quillbot <teks>'],
  example: 'Saya sedang belajar membuat bot WhatsApp',
  url: (text) => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/quillbot?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Tugasmu membantu parafrase. Tulis ulang teks pengguna dengan bahasa yang lebih alami dan jelas, pertahankan maksud, fakta, dan bahasa asal. Kembalikan hanya hasil parafrase.',
});
