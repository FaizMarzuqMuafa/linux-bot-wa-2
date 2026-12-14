import { generateTextImage } from '../../../library/aiImageProviders.js';

const handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim();
  if (!prompt) return m.reply(`Contoh: ${usedPrefix || '.'}${command || 'createimg'} seekor rubah kecil di hutan bersalju, ilustrasi digital`);
  try {
    if (typeof m.react === 'function') await m.react('🎨');
    const result = await generateTextImage(prompt);
    await conn.sendMessage(m.chat, {
      image: result.buffer,
      mimetype: result.mime,
      caption: `🎨 *AI Image Generator*\n*Prompt:* ${prompt}\n*Provider:* ${result.provider}`
    }, { quoted: m });
    if (typeof m.react === 'function') await m.react('✅');
  } catch (error) {
    console.error('[CREATEIMG]', error?.stack || error);
    try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
    await m.reply(`❌ Gagal membuat gambar: ${String(error?.message || error).slice(0, 700)}`);
  }
};
handler.help = ['createimg <prompt>'];
handler.tags = ['ai'];
handler.command = /^createimg$/i;
handler.limit = true;
export default handler;
