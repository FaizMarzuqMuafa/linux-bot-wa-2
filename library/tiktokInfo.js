import axios from 'axios';

const TIKTOK_BOLD_A = 0x1D5D4;

export function tiktokSpacedBold(text) {
  return String(text || '').split(/\s+-\s+/).map(part =>
    Array.from(part.trim().toUpperCase()).map(ch => {
      const c = ch.charCodeAt(0);
      return c >= 65 && c <= 90 ? String.fromCodePoint(TIKTOK_BOLD_A + c - 65) : ch;
    }).join(' ')
  ).join('  -  ');
}

export function tiktokInfoFromRaw(v = {}) {
  const raw = v && typeof v === 'object' ? v : {};
  const pick = (...vals) => vals.find(x => x !== undefined && x !== null && x !== '');
  const st = raw.stats || raw.statistics || {};
  const a = raw.author && typeof raw.author === 'object' ? raw.author : {};
  const mi = raw.music_info || raw.musicInfo || (raw.music && typeof raw.music === 'object' ? raw.music : {});
  return {
    title: String(pick(raw.title, raw.desc, raw.description, '') ?? ''),
    author: String(pick(a.nickname, a.name, typeof raw.author === 'string' ? raw.author : undefined, '') ?? ''),
    author_id: String(pick(a.unique_id, a.uniqueId, a.username, '') ?? ''),
    music_title: String(pick(mi.title, mi.name, '') ?? ''),
    music_author: String(pick(mi.author, mi.authorName, '') ?? ''),
    region: String(pick(raw.region, '') ?? ''),
    duration: Number(pick(raw.duration, raw.video?.duration, 0)) || 0,
    create_time: Number(pick(raw.create_time, raw.createTime, 0)) || 0,
    stats: {
      views: pick(raw.play_count, raw.playCount, st.play_count, st.playCount),
      likes: pick(raw.digg_count, raw.diggCount, st.digg_count, st.diggCount, st.like_count, st.likeCount),
      comments: pick(raw.comment_count, raw.commentCount, st.comment_count, st.commentCount),
      shares: pick(raw.share_count, raw.shareCount, st.share_count, st.shareCount),
      downloads: pick(raw.download_count, raw.downloadCount, st.download_count, st.downloadCount)
    }
  };
}

export function formatTikTokInfo(info = {}, heading = 'TIKTOK - DOWNLOADER') {
  const has = v => v !== undefined && v !== null && v !== '' && !(typeof v === 'number' && !Number.isFinite(v));
  const clean = (v, max = 500) => {
    const t = String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
    return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
  };
  const fmtNum = v => (has(v) && Number.isFinite(Number(v))) ? Number(v).toLocaleString('id-ID') : '-';

  const name = clean(info.author, 100);
  const uid = clean(info.author_id ?? info.authorId, 60).replace(/^@/, '');
  let authorLine = '-';
  if (name && uid && name.toLowerCase() !== uid.toLowerCase()) authorLine = `*${name}* (${uid})`;
  else if (name || uid) authorLine = `*${name || uid}*`;

  const caption = clean(info.title, 500) || '-';
  const music = [clean(info.music_title, 120), clean(info.music_author, 80)].filter(Boolean).join(' - ') || '-';
  const seconds = Math.round(Number(info.duration) || 0);
  const duration = seconds > 0 ? `${seconds} Seconds` : '-';

  let uploaded = '-';
  const ts = Number(info.create_time) || 0;
  if (ts > 0) {
    try {
      const d = new Date(ts < 1e11 ? ts * 1000 : ts);
      const tz = 'Asia/Jakarta';
      const datePart = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
      const timePart = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(d).replace(/\u202f/g, ' ');
      uploaded = `${datePart} at ${timePart}`;
    } catch {}
  }
  const region = clean(info.region, 10) || '-';

  const lines = [
    `🎵 *${tiktokSpacedBold(heading)}*`,
    '',
    `- Author: ${authorLine}`,
    `- Caption: ${caption}`,
    `- Music: ${music}`,
    `- Duration: ${duration}`,
    `- Uploaded: ${uploaded}`,
    `- Region: ${region}`
  ];
  const st = info.stats || {};
  if ([st.views, st.likes, st.comments, st.shares, st.downloads].some(has)) {
    lines.push(
      '',
      '*Statistik Video:*',
      `- Views: *${fmtNum(st.views)}*`,
      `- Likes: *${fmtNum(st.likes)}*`,
      `- Comments: *${fmtNum(st.comments)}*`,
      `- Shares: *${fmtNum(st.shares)}*`,
      `- Downloads: *${fmtNum(st.downloads)}*`
    );
  }
  return lines.join('\n');
}

const resolveAssetUrl = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('//')) return `https:${raw}`;
  return `https://tikwm.com/${raw.replace(/^\/+/, '')}`;
};

export async function tiktok2x(query) {
  try {
    const url = String(query || '').trim();
    if (!/^https?:\/\//i.test(url)) throw new Error('URL TikTok tidak valid');

    const params = new URLSearchParams();
    params.set('url', url);
    params.set('hd', '1');
    const response = await axios({
      method: 'POST',
      url: 'https://tikwm.com/api/',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Accept': 'application/json, text/plain, */*',
        'Cookie': 'current_language=en',
        'Origin': 'https://www.tikwm.com',
        'Referer': 'https://www.tikwm.com/',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36'
      },
      data: params,
      timeout: 30000
    });
    if (!response.data || Number(response.data.code) !== 0 || !response.data.data) {
      throw new Error(response.data?.msg || 'API TikWM Error / Video tidak ditemukan');
    }
    const v = response.data.data;
    return {
      ...tiktokInfoFromRaw(v),
      title: v.title || 'TikTok Video',
      cover: resolveAssetUrl(v.cover),
      origin_cover: resolveAssetUrl(v.origin_cover),
      no_watermark: resolveAssetUrl(v.play),
      no_watermark_hd: resolveAssetUrl(v.hdplay),
      watermark: resolveAssetUrl(v.wmplay),
      music: resolveAssetUrl(v.music || v.music_info?.play),
      duration: Number(v.duration || 0),
      images: Array.isArray(v.images) ? v.images.map(resolveAssetUrl).filter(Boolean) : []
    };
  } catch (err) {
    console.error('[TIKTOK API ERROR]', err?.stack || err);
    return { error: true, message: err?.message || 'Gagal mengambil data TikTok' };
  }
}

Object.assign(globalThis, { tiktokSpacedBold, tiktokInfoFromRaw, formatTikTokInfo, tiktok2x });
