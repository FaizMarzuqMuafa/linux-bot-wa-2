import { getFootballNews } from './footballCore.mjs';
export default {
  name: 'football-news-indonesia',
  commands: ['bolaid'],
  async execute({ replyV1 }) {
    const items = await getFootballNews(true);
    if (!items.length) { await replyV1('Berita sepak bola Indonesia belum bisa diambil. Sumber berita sedang tidak merespons.'); return true; }
    await replyV1('🇮🇩 BERITA SEPAK BOLA INDONESIA\n\n' + items.map((item, i) => `${i + 1}. ${item.title}${item.link ? '\n' + item.link : ''}`).join('\n\n') + '\n\nSumber: Bola.net RSS');
    return true;
  }
};
