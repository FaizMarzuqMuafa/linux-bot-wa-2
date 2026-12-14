import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "yt":
{
 const axios = (axiosModule.default ?? axiosModule);
 if (!text) return replyV1(\`Contoh penggunaan:
• yt search XnalzNotDev
• yt channel XnalzNotDev
• yt latest alquiz ganteng
• yt stat https://youtube.com/watch?v=abc123\`);

 const subcmd = text.split(' ')[0].toLowerCase();
 const query = text.replace(subcmd, '').trim();
 const apikey = getXeryuuPrivateKey('youtubeApiKey', 'YOUTUBE_API_KEY', ['youtubeApiKey', 'googleApiKey']);
  if (!apikey) return replyV1('⚙️ YouTube Data API belum dikonfigurasi. Isi YOUTUBE_API_KEY atau xeryuuApiKeys.youtubeApiKey di settings.js lokal.');

 if (!['search', 'channel', 'latest', 'stat'].includes(subcmd))
 return replyV1('Subfitur tidak dikenal. Gunakan salah satu: search, channel, latest, stat');

 try {
 if (subcmd === 'search') {
 if (!query) return replyV1('Contoh: yt search lofi chill');
 const { data } = await axios.get(\`https://www.googleapis.com/youtube/v3/search\`, {
 params: {
 part: 'snippet',
 q: query,
 key: apikey,
 type: 'video',
 maxResults: 30 // lu atur aj bebas
 }
 });

 if (!data.items.length) return replyV1('Video tidak ditemukan.');
 let teks = '*Hasil Pencarian YouTube:*\\n\\n';
 data.items.forEach(v => {
 teks += \`• *\${v.snippet.title}*\\n\`;
 teks += \` Channel: \${v.snippet.channelTitle}\\n\`;
 teks += \` Link: https://youtube.com/watch?v=\${v.id.videoId}\\n\\n\`;
 });
 return replyV1(teks);
 }

 if (subcmd === 'channel') {
 if (!query) return replyV1('Contoh: yt channel lofi girl');
 const search = await axios.get(\`https://www.googleapis.com/youtube/v3/search\`, {
 params: {
 part: 'snippet',
 q: query,
 type: 'channel',
 key: apikey
 }
 });

 const ch = search.data.items[0];
 if (!ch) return replyV1('Channel tidak ditemukan.');
 const channelId = ch.id.channelId;
 const detail = await axios.get(\`https://www.googleapis.com/youtube/v3/channels\`, {
 params: {
 part: 'snippet,statistics,brandingSettings',
 id: channelId,
 key: apikey
 }
 });

 const info = detail.data.items[0];
 if (!info) return replyV1('Gagal mengambil detail channel.');
 const bannerUrl = info.brandingSettings?.image?.bannerExternalUrl;
 const cap = \`*Channel Info:*
• *Nama:* \${info.snippet.title}
• *Subscriber:* \${info.statistics.subscriberCount}
• *Views:* \${info.statistics.viewCount}
• *Total Video:* \${info.statistics.videoCount}
• *Dibuat:* \${new Date(info.snippet.publishedAt).toLocaleDateString()}
• *Lokasi:* \${info.snippet.country || 'Tidak diketahui'}
• *Link:* https://youtube.com/channel/\${channelId}

*Deskripsi:*\\n\${info.snippet.description?.slice(0, 500) || 'Tidak ada deskripsi.'}\`;

 await conn.sendMessage(m.chat, {
 image: { url: info.snippet.thumbnails.high.url },
 caption: cap
 }, { quoted: m });

 if (bannerUrl) await conn.sendMessage(m.chat, {
 image: { url: bannerUrl },
 caption: 'Banner Channel'
 }, { quoted: m });
 return;
 }

 if (subcmd === 'latest') {
 if (!query) return replyV1('Contoh: yt latest lofi girl');
 const search = await axios.get(\`https://www.googleapis.com/youtube/v3/search\`, {
 params: {
 part: 'snippet',
 q: query,
 type: 'channel',
 key: apikey
 }
 });

 const ch = search.data.items[0];
 if (!ch) return replyV1('Channel tidak ditemukan.');
 const channelId = ch.id.channelId;
 const latest = await axios.get(\`https://www.googleapis.com/youtube/v3/search\`, {
 params: {
 key: apikey,
 channelId,
 part: 'snippet,id',
 order: 'date',
 maxResults: 1
 }
 });

 const vid = latest.data.items[0];
 if (!vid) return replyV1('Video terbaru tidak ditemukan.');
 const caption = \`*Video Terbaru dari \${vid.snippet.channelTitle}:*
• *Judul:* \${vid.snippet.title}
• *Link:* https://youtube.com/watch?v=\${vid.id.videoId}\`;

 return conn.sendMessage(m.chat, {
 image: { url: vid.snippet.thumbnails.high.url },
 caption
 }, { quoted: m });
 }

 if (subcmd === 'stat') {
 if (!query.includes('youtube.com/watch')) return replyV1('Contoh: yt stat https://youtube.com/watch?v=abc123');
 const videoId = new URL(query).searchParams.get('v');
 const res = await axios.get(\`https://www.googleapis.com/youtube/v3/videos\`, {
 params: {
 part: 'snippet,statistics,status,contentDetails',
 id: videoId,
 key: apikey
 }
 });

 const video = res.data.items[0];
 if (!video) return replyV1('Video tidak ditemukan.');
 const cap = \`*Statistik Video:*
• *Judul:* \${video.snippet.title}
• *Channel:* \${video.snippet.channelTitle}
• *Tayang:* \${new Date(video.snippet.publishedAt).toLocaleDateString()}
• *Views:* \${video.statistics.viewCount}
• *Likes:* \${video.statistics.likeCount}
• *Komentar:* \${video.statistics.commentCount}
• *Kategori ID:* \${video.snippet.categoryId}
• *Status:* \${video.status.privacyStatus}
• *Lisensi:* \${video.status.license}
• *Tags:* \${video.snippet.tags?.slice(0, 5).join(', ') || 'Tidak ada tag'}
• *Link:* https://youtube.com/watch?v=\${videoId}

*Deskripsi:*
\${video.snippet.description?.slice(0, 1000) || 'Tidak ada deskripsi.'}\`;
 return replyV1(cap);
 }
 } catch (err) {
 console.error(err);
 return replyV1('Gagal mengambil data dari YouTube. Coba lagi nanti.');
 }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:yt",
  commands: ["yt"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
