export async function executeYouTubeDownload(context = {}, dependencies = null) {
  const send = typeof context.replyV1 === 'function'
    ? context.replyV1
    : typeof context.reply === 'function'
      ? context.reply
      : null;
  if (!send) throw new TypeError('Fungsi reply tidak tersedia untuk plugin youtube.');

  const prefix = String(context.prefix || context.usedPrefix || '.');
  const input = String(context.text || (Array.isArray(context.args) ? context.args.join(' ') : '')).trim();
  if (!input) {
    await send(`Cara penggunaan:\n${prefix}youtube <link-video-youtube>\n\nContoh:\n${prefix}youtube https://www.youtube.com/watch?v=VIDEO_ID`);
    return true;
  }

  try {
    const importedTools = dependencies || await import('../../library/musicDownloader.js');
    const mediaTools = importedTools?.default && typeof importedTools.default.downloadYouTubeVideo === 'function'
      ? importedTools.default
      : importedTools;
    if (typeof mediaTools.normalizeYouTubeUrl !== 'function' || typeof mediaTools.downloadYouTubeVideo !== 'function') {
      throw new Error('Downloader YouTube Xeryuu tidak lengkap. Pastikan library/musicDownloader.js versi terbaru terpasang.');
    }

    const rawUrl = input.split(/\s+/)[0];
    const youtubeUrl = mediaTools.normalizeYouTubeUrl(rawUrl);
    if (!youtubeUrl) {
      await send(`❌ Link tidak valid. Gunakan tautan video YouTube, misalnya:\n${prefix}youtube https://www.youtube.com/watch?v=VIDEO_ID`);
      return true;
    }

    const conn = context.conn;
    const m = context.m || {};
    if (!conn || typeof conn.sendMessage !== 'function' || !m.chat) {
      throw new Error('Koneksi WhatsApp atau informasi chat tidak tersedia.');
    }
    const react = async emoji => conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => {});
    await react('⏳');

    const media = await mediaTools.downloadYouTubeVideo(youtubeUrl);
    if (!media || !Buffer.isBuffer(media.buffer) || media.buffer.length < 1024) {
      throw new Error('Downloader tidak menghasilkan file video yang valid.');
    }
    if (media.buffer.length > 58 * 1024 * 1024) {
      throw new Error('Ukuran video melebihi batas aman pengiriman WhatsApp (58 MB).');
    }

    const title = String(media.title || 'YouTube Video')
      .replace(/[\\/:*?"<>|\r\n\t]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120) || 'YouTube Video';
    const caption = `🎬 *YouTube Downloader*\n📝 ${title}\n⚙️ Provider: ${media.provider || 'Xeryuu Multi-provider'}`;
    const quoted = { quoted: m };
    // Batas video WhatsApp 64 MB (koneksi lambat) / 100 MB (cepat); di atasnya dikirim sebagai dokumen (maks. 2 GB).
    if (media.buffer.length > 64 * 1024 * 1024) {
      await conn.sendMessage(m.chat, {
        document: media.buffer,
        mimetype: 'video/mp4',
        fileName: `${title}.mp4`,
        caption
      }, quoted);
    } else {
      await conn.sendMessage(m.chat, {
        video: media.buffer,
        mimetype: 'video/mp4',
        fileName: `${title}.mp4`,
        caption
      }, quoted);
    }
    await react('✅');
    return true;
  } catch (error) {
    console.error('[YOUTUBE DOWNLOAD]', error?.stack || error);
    const conn = context.conn;
    const m = context.m || {};
    if (conn?.sendMessage && m.chat) {
      await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    }
    await send(`❌ Gagal mengunduh video YouTube: ${error?.message || 'semua provider gagal atau tidak mengembalikan file valid.'}`);
    return true;
  }
}

export default {
  name: 'youtube',
  commands: ['youtube'],
  execute(context = {}) {
    return executeYouTubeDownload(context);
  }
};
