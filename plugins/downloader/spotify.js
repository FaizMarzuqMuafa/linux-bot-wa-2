import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spotify":
{
  const SPOTIFY_URL_RE = /^https?:\\/\\/open\\.spotify\\.com\\/(?:intl-[a-z]+\\/)?track\\/([A-Za-z0-9]+)/i;
  const SPOTIFY_SEARCH_BASE = 'https://spotmp3.net';
  const SPOTIFY_SAVER_BASE = 'https://spotsaver.net';
  const spotifyHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    Accept: 'application/json, text/plain, */*',
    Origin: SPOTIFY_SAVER_BASE,
    Referer: \`\${SPOTIFY_SAVER_BASE}/\`
  };

  const spotifyFmtDuration = (ms) => {
    if (!ms || isNaN(ms)) return null;
    const s = Math.round(Number(ms) / 1000);
    return \`\${Math.floor(s / 60)}:\${String(s % 60).padStart(2, '0')}\`;
  };
  const spotifyFmtAny = (d) => {
    if (d === null || d === undefined || d === '' || d === '-') return '-';
    if (typeof d === 'string' && d.includes(':')) return d;
    const n = Number(d);
    if (isNaN(n)) return String(d);
    const sec = Math.round(n > 100000 ? n / 1000 : n);
    return \`\${Math.floor(sec / 60)}:\${String(sec % 60).padStart(2, '0')}\`;
  };

  async function spotifySearch(query) {
    const { data } = await axios.get(\`\${SPOTIFY_SEARCH_BASE}/api/v1/search\`, { params: { q: query }, headers: spotifyHeaders, timeout: 30000 });
    const tracks = (data?.sections?.find(v => v.type === 'track') || {}).items || [];
    if (!tracks.length) throw new Error('Lagu tidak ditemukan.');
    return tracks.map(item => {
      const tid = item.id || (item.url || '').match(/track\\/([A-Za-z0-9]+)/)?.[1] || null;
      return {
        title: item.title || '-',
        artist: item.subtitle || '-',
        album: item.album || '-',
        duration: spotifyFmtDuration(item.duration_ms) || '-',
        cover: item.cover || item.image || item.thumbnail || null,
        date: item.date || item.release_date || '-',
        url: item.url || (tid ? \`https://open.spotify.com/track/\${tid}\` : null)
      };
    });
  }

  async function spotifyResolve(trackUrl) {
    const lookup = await axios.get(\`\${SPOTIFY_SAVER_BASE}/api/spotify/\`, { params: { url: trackUrl }, headers: spotifyHeaders, timeout: 30000 });
    const item = lookup.data?.items?.[0];
    if (!item) throw new Error('Track Spotify tidak ditemukan.');
    const cover = item.cover || item.image || item.thumbnail || item.album?.cover || item.album?.image || null;
    const jsonHeaders = { ...spotifyHeaders, 'Content-Type': 'application/json' };
    const idRes = await axios.post(\`\${SPOTIFY_SAVER_BASE}/api/get-id/\`, { title: item.title, artist: item.artist }, { headers: jsonHeaders, timeout: 30000 });
    const videoId = idRes.data?.videoId;
    if (!videoId) throw new Error('Video ID tidak ditemukan.');
    const dlRes = await axios.post(\`\${SPOTIFY_SAVER_BASE}/api/download/\`, {
      videoId, candidateIds: [], format: 'mp3', title: \`\${item.title} - \${item.artist}\`, licenseKey: null
    }, { headers: jsonHeaders, timeout: 60000 });
    const d = dlRes.data;
    const download = d?.url || d?.download || d?.downloadUrl || d?.audio || d?.result?.url || d?.result?.download || null;
    if (!download) throw new Error('URL download tidak ditemukan.');
    const tid = (trackUrl.match(/track\\/([A-Za-z0-9]+)/) || [])[1];
    return {
      title: item.title || '-', artist: item.artist || '-', album: item.album || '-',
      duration: item.duration || '-', cover, date: item.release_date || item.date || '-',
      spotify: tid ? \`https://open.spotify.com/track/\${tid}\` : trackUrl, download
    };
  }

  async function spotifyFetchBuffer(fetchUrl, kind) {
    const res = await axios.get(fetchUrl, {
      responseType: 'arraybuffer', timeout: 120000,
      maxContentLength: 100 * 1024 * 1024, maxBodyLength: 100 * 1024 * 1024,
      headers: { 'User-Agent': spotifyHeaders['User-Agent'] }
    });
    const type = String(res.headers['content-type'] || '').toLowerCase();
    if (kind === 'audio' && (type.includes('text/html') || type.includes('application/json'))) {
      throw new Error('URL download tidak mengembalikan audio');
    }
    return Buffer.from(res.data);
  }

  // Cache ringan di library/database/cache/spotify: lagu yang pernah diunduh dikirim
  // lagi dari disk tanpa pencarian/unduh ulang.
  const spotifyCacheDir = projectPath('library', 'database', 'cache', 'spotify');
  try { fs.mkdirSync(spotifyCacheDir, { recursive: true }); } catch {}
  const spotifyCacheSafeKey = (k) => String(k || '').replace(/[^\\w-]/g, '');
  const spotifyCacheNorm = (q) => String(q).toLowerCase().replace(/\\s+/g, ' ').trim();
  const spotifyCacheAliasPath = (q) => path.join(spotifyCacheDir, \`q-\${crypto.createHash('sha1').update(spotifyCacheNorm(q)).digest('hex').slice(0, 24)}.json\`);
  async function spotifyCacheGet(key) {
    key = spotifyCacheSafeKey(key);
    if (!key) return null;
    try {
      const meta = JSON.parse(await fs.promises.readFile(path.join(spotifyCacheDir, \`\${key}.json\`), 'utf8'));
      const audio = await fs.promises.readFile(path.join(spotifyCacheDir, \`\${key}.mp3\`));
      if (audio.length < 10 * 1024) throw new Error('cache rusak');
      const cover = await fs.promises.readFile(path.join(spotifyCacheDir, \`\${key}.jpg\`)).catch(() => null);
      return { meta, audio, cover };
    } catch { return null; }
  }
  async function spotifyCacheFindByQuery(q) {
    try {
      const a = JSON.parse(await fs.promises.readFile(spotifyCacheAliasPath(q), 'utf8'));
      return a?.key ? await spotifyCacheGet(a.key) : null;
    } catch { return null; }
  }
  async function spotifyCacheSave(key, meta, audio, cover, query) {
    key = spotifyCacheSafeKey(key);
    if (!key || !Buffer.isBuffer(audio) || audio.length < 10 * 1024) return;
    try {
      await fs.promises.writeFile(path.join(spotifyCacheDir, \`\${key}.mp3\`), audio);
      if (Buffer.isBuffer(cover) && cover.length > 1000) await fs.promises.writeFile(path.join(spotifyCacheDir, \`\${key}.jpg\`), cover);
      await fs.promises.writeFile(path.join(spotifyCacheDir, \`\${key}.json\`), JSON.stringify(meta || {}));
      if (query) await fs.promises.writeFile(spotifyCacheAliasPath(query), JSON.stringify({ key }));
    } catch (cacheError) { console.warn('[SPOTIFY CACHE]', cacheError?.message || cacheError); }
  }

  const spotifyInput = String(text || '').trim();
  if (!spotifyInput) {
    return replyV1(\`🎵 *Spotify*\\n\\nMasukkan judul lagu/artis, atau link track Spotify.\\n\\nContoh:\\n\${prefix}spotify shape of you\\n\${prefix}spotify https://open.spotify.com/track/xxxx\`);
  }

  await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
  try {
    const isUrl = SPOTIFY_URL_RE.test(spotifyInput);
    let trackUrl = spotifyInput;
    let hit = isUrl
      ? await spotifyCacheGet(\`sp-\${spotifyInput.match(SPOTIFY_URL_RE)[1]}\`)
      : await spotifyCacheFindByQuery(spotifyInput);

    if (!hit && !isUrl) {
      const first = (await spotifySearch(spotifyInput))[0];
      if (!first?.url) throw new Error('URL Spotify tidak ditemukan dari hasil pencarian.');
      trackUrl = first.url;
      const tid = (trackUrl.match(/track\\/([A-Za-z0-9]+)/) || [])[1];
      if (tid) hit = await spotifyCacheGet(\`sp-\${tid}\`);
    }

    let r, audio, cover;
    if (hit) {
      r = hit.meta; audio = hit.audio; cover = hit.cover;
    } else {
      r = await spotifyResolve(trackUrl);
      [audio, cover] = await Promise.all([
        spotifyFetchBuffer(r.download, 'audio').catch(fetchErr => { console.error('[SPOTIFY DOWNLOAD]', fetchErr.message); return null; }),
        r.cover ? spotifyFetchBuffer(r.cover, 'image').catch(() => null) : null
      ]);
      const tid = (r.spotify || '').match(/track\\/([A-Za-z0-9]+)/)?.[1];
      if (audio && tid) {
        spotifyCacheSave(\`sp-\${tid}\`, { title: r.title, artist: r.artist, album: r.album, duration: r.duration, spotify: r.spotify, cover: r.cover }, audio, cover, spotifyInput).catch(() => {});
      }
    }

    const caption = \`🎵 *SPOTIFY*\\n\\n\` +
      \`❀ Judul  : \${r.title}\\n\` +
      \`❀ Artis  : \${r.artist}\\n\` +
      \`❀ Album  : \${r.album}\\n\` +
      \`❀ Durasi : \${spotifyFmtAny(r.duration)}\\n\` +
      \`❀ Link   : \${r.spotify}\`;
    const image = cover || (r.cover ? { url: r.cover } : null);
    if (image) {
      await conn.sendMessage(m.chat, { image, caption }, { quoted: m }).catch(() => replyV1(caption));
    } else {
      await replyV1(caption);
    }

    const audioPayload = audio || (r.download ? { url: r.download } : null);
    if (!audioPayload) throw new Error('Audio tidak tersedia untuk dikirim.');
    await conn.sendMessage(m.chat, { audio: audioPayload, mimetype: 'audio/mpeg', fileName: \`\${r.title}.mp3\` }, { quoted: m });
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
  } catch (spotifyError) {
    console.error('[SPOTIFY]', spotifyError?.stack || spotifyError);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    return replyV1(\`❌ \${spotifyError?.message || 'Pencarian/unduhan Spotify gagal, coba lagi nanti.'}\`);
  }
break;
}
}`;

export default createLegacyCommandPlugin({
  name: "command:spotify",
  commands: ["spotify"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
