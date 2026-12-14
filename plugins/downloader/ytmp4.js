// .ytmp4 / .ytvideo — video YouTube (link atau judul).
// Memakai mesin ytmp4 dari SC Mornye (library/ytmp4Mornye.js): beberapa mesin cadangan dicoba paralel,
// lalu cobalt komunitas dan yt-dlp sebagai cadangan terakhir.
import { createPortedPlugin } from '../../library/fiturTambahan.js';
import { getUrl, isYoutubeUrl, searchYoutube, sendYoutubeVideo } from '../../library/ytmp4Mornye.js';

async function handler(m, { sock, prefix, command }) {
  const quotedText = m.quoted ? String(m.quoted.text || m.quoted.caption || '') : '';
  const input = String(m.text || quotedText || '').trim();
  if (!input) {
    return m.reply(`*YOUTUBE VIDEO*\n\nContoh:\n${prefix}${command} https://youtu.be/xxxx\n${prefix}${command} honeystars`);
  }

  let url = getUrl(input);
  if (url && !isYoutubeUrl(url)) return m.reply('❌ URL harus link YouTube.');

  m.react('⏳');
  try {
    if (!url) url = (await searchYoutube(input, 1))[0].url;
    await sendYoutubeVideo(sock, m.chat, m, url);
    m.react('✅');
  } catch (err) {
    console.error('[YTMP4]', err?.message || err);
    m.react('❌');
    return m.reply(`❌ Gagal memproses video YouTube: ${err?.message || err}`);
  }
}

export default createPortedPlugin({
  name: 'xeryuu:ytmp4',
  commands: ['ytmp4', 'youtubemp4', 'ytvideo'],
  pluginConfig: {},
  handler
});
