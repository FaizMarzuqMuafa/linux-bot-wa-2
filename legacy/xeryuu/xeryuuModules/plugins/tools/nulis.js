import xeryuuExtras from '../../../../../library/xeryuuExtras.js';

const pluginConfig = {
  name: 'nulis',
  alias: ['tulis', 'write'],
  category: 'tools',
  description: 'Generate tulisan tangan di kertas buku tulis',
  usage: '.nulis <teks>',
  example: '.nulis Aku sedang belajar JavaScript',
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = String(m.args?.join(' ') || '').trim();
  if (!text) {
    return m.reply(
      `⚠️ *CARA PAKAI*\n\n> \`${m.prefix}nulis <teks>\`\n\n> Contoh:\n> \`${m.prefix}nulis Aku sedang belajar JavaScript\``
    );
  }
  if (text.length > 500) return m.reply('❌ Teks terlalu panjang. Maksimal 500 karakter.');
  try {
    await m.react('🕒');
    const buffer = await xeryuuExtras.createNulisImage(text);
    await sock.sendMedia(
      m.chat,
      buffer,
      '✍️ Hasil tulisan tangan bergaya buku tulis Xeryuu 📖',
      m,
      { type: 'image' }
    );
    await m.react('✅');
  } catch (error) {
    const detail = String(error?.message || error || 'kesalahan tidak diketahui').slice(0, 160);
    console.error('[XERYUU NULIS ERROR]', detail);
    await m.react('❌');
    return m.reply('❌ Gagal membuat gambar tulisan. ' + detail);
  }
}

export { pluginConfig as config, handler };
