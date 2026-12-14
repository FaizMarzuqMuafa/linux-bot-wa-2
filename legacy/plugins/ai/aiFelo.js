import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

export default createLegacyTextAIHandler({
  name: 'Felo AI',
  command: /^felo$/i,
  help: ['felo <pertanyaan>'],
  example: 'Apa itu bot WhatsApp',
  url: text => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/feloai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Jawab pertanyaan dengan jelas. Jika pertanyaan meminta informasi terkini atau sumber, jangan mengarang URL maupun sumber; beri tahu pengguna bila akses pencarian langsung tidak tersedia.',
  transformResponse: payload => {
    const answer = String(payload?.result ?? payload?.data?.result ?? '').trim();
    const sources = Array.isArray(payload?.sources) ? payload.sources.slice(0, 5).map((item, index) => `${index + 1}. ${item?.title || 'Sumber'}\n${item?.url || ''}`).filter(item => !item.endsWith('\n')).join('\n\n') : '';
    return answer ? `${answer}${sources ? `\n\nSumber dari provider:\n${sources}` : ''}` : '';
  }
});
