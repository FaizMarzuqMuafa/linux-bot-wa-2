import { getFootballScores } from './footballCore.mjs';
export default {
  name: 'football-live-scores',
  commands: ['skorbola'],
  async execute({ args = [], replyV1 }) {
    const requested = String(args[0] || '').toLowerCase();
    const scope = ['indo', 'indonesia'].includes(requested) ? 'indo' : ['intl', 'internasional'].includes(requested) ? 'intl' : 'all';
    const scores = await getFootballScores(scope);
    if (!scores.length) { await replyV1('Belum ada data skor yang tersedia saat ini. Coba lagi beberapa saat.'); return true; }
    await replyV1('⚽ SKOR SEPAK BOLA\n\n' + scores.map(item => `🏆 ${item.league}\n${item.home} ${item.homeScore} - ${item.awayScore} ${item.away}\n⏱️ ${item.status}`).join('\n\n') + '\n\nSumber: ESPN');
    return true;
  }
};
