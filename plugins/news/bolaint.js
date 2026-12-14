import { getFootballNews } from './footballCore.mjs';
export default {
  name: 'football-news-international',
  commands: ['bolaint'],
  async execute({ replyV1 }) {
    const items = await getFootballNews(false);
    if (!items.length) { await replyV1('Berita sepak bola internasional belum bisa diambil. Sumber berita sedang tidak merespons.'); return true; }
    await replyV1('🌍 BERITA SEPAK BOLA INTERNASIONAL\n\n' + items.map((item, i) => `${i + 1}. ${item.title}${item.link ? '\n' + item.link : ''}`).join('\n\n') + '\n\nSumber: ESPN / BBC Sport RSS');
    return true;
  }
};
