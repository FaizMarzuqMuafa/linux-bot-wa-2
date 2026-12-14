const timeout = ms => AbortSignal.timeout(ms);
async function getText(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'Xeryuu-MD/18.0 football-news' },
    signal: timeout(12000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}
const decode = value => String(value || '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]+>/g, '').trim();
export async function getFootballNews(indonesia = true) {
  const feeds = indonesia
    ? ['https://rss.detik.com/index.php/sepakbola', 'https://www.antaranews.com/rss/sepakbola.xml', 'https://sindikasi.okezone.com/index.php/rss/14/RSS2.0']
    : ['https://www.espn.com/espn/rss/soccer/news', 'https://feeds.bbci.co.uk/sport/football/rss.xml'];
  const items = [];
  for (const url of feeds) {
    try {
      const xml = await getText(url);
      const matches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 8);
      for (const match of matches) {
        const field = name => decode((match[1].match(new RegExp('<' + name + '>([\\s\\S]*?)<\\/' + name + '>', 'i')) || [,''])[1]);
        const title = field('title');
        if (title) items.push({ title, link: field('link'), date: field('pubDate') });
      }
    } catch (error) {
      console.warn('[FOOTBALL RSS]', url, error.message);
    }
  }
  return [...new Map(items.map(item => [item.title, item])).values()].slice(0, 7);
}
export async function getFootballScores(scope = 'all') {
  const leagues = [
    ['Indonesia Super League', 'idn.1'], ['Premier League', 'eng.1'],
    ['La Liga', 'esp.1'], ['Bundesliga', 'ger.1'], ['Serie A', 'ita.1'],
    ['Ligue 1', 'fra.1'], ['UEFA Champions League', 'uefa.champions']
  ];
  const selected = scope === 'indo' ? leagues.slice(0, 1)
    : scope === 'intl' ? leagues.slice(1) : leagues;
  const output = [];
  for (const [label, code] of selected) {
    try {
      const response = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + code + '/scoreboard', {
        headers: { 'user-agent': 'Xeryuu-MD/18.0 football-scores' }, signal: timeout(12000)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      for (const event of (data.events || []).slice(0, 5)) {
        const competition = event.competitions?.[0];
        const teams = competition?.competitors || [];
        const home = teams.find(team => team.homeAway === 'home') || teams[0];
        const away = teams.find(team => team.homeAway === 'away') || teams[1];
        if (!home || !away) continue;
        const status = competition?.status?.type?.shortDetail || event.status?.type?.shortDetail || 'Jadwal';
        output.push({ league: label, home: home.team?.displayName || home.team?.name || 'Home', homeScore: home.score ?? '-', away: away.team?.displayName || away.team?.name || 'Away', awayScore: away.score ?? '-', status });
      }
    } catch (error) {
      console.warn('[FOOTBALL SCORE]', label, error.message);
    }
  }
  return output;
}
