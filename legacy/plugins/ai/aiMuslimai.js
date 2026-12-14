import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Muslim AI',
  command: /^muslim-ai$/i,
  help: ['muslim-ai <pertanyaan>'],
  example: 'Assalamualaikum',
  url: (text) => `https://api.ootaizumi.web.id/ai/muslim-ai?text=${encodeURIComponent(text || 'assalamualaikum')}`,
  systemPrompt: 'Kamu membantu pertanyaan umum seputar Islam secara hormat. Jangan mengarang ayat atau hadis, nomor surat, sanad, fatwa, atau kutipan persis. Bila tidak yakin, katakan perlu verifikasi dari sumber agama tepercaya.',
});
