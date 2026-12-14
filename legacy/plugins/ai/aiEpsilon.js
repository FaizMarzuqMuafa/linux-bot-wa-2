import { createLegacyTextAIHandler } from '../../../library/legacyAiTextHandler.js';

function formatPapers(payload) {
  const papers = payload?.result ?? payload?.data?.result;
  if (Array.isArray(papers)) return papers.slice(0, 5).map((paper, i) => {
    const abstract = String(paper?.abstract || '').trim();
    return [
      `${i + 1}. ${paper?.title || 'Judul tidak tersedia'}`,
      `Penulis: ${paper?.authors || 'Tidak tersedia'}`,
      `Tahun: ${paper?.year || 'Tidak tersedia'}`,
      `Link: ${paper?.url || 'Tidak tersedia'}`,
      abstract ? `\n${abstract.slice(0, 300)}${abstract.length > 300 ? '…' : ''}` : ''
    ].filter(Boolean).join('\n');
  }).join('\n\n');
  return typeof papers === 'string' ? papers : '';
}

export default createLegacyTextAIHandler({
  name: 'Epsilon AI',
  command: /^epsilon$/i,
  help: ['epsilon <pertanyaan>'],
  example: 'Apa itu chatbot',
  url: text => `${String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '')}/faa/epsilon-ai?text=${encodeURIComponent(text)}`,
  systemPrompt: 'Bantu menjawab pertanyaan akademik. Jangan mengarang judul artikel, penulis, tahun, DOI, URL, atau kutipan. Bila tidak dapat menelusuri publikasi secara langsung, nyatakan batasan itu dan berikan penjelasan umum yang berguna.',
  transformResponse: formatPapers
});
