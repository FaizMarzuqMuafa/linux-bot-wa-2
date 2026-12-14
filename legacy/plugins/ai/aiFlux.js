import { generateTextImage } from '../../../library/aiImageProviders.js';

const handler = async (m, { conn, text, args, usedPrefix, command }) => {
  const prompt = String(text || args?.join(' ') || m.quoted?.text || m.quoted?.message?.conversation || '').trim();
  if (!prompt) return conn.sendMessage(m.chat, {
    text: `Masukkan prompt.\nContoh: ${usedPrefix || '.'}${command || 'flux'} langit malam penuh bintang gaya anime`
  }, { quoted: m });

  try {
    if (typeof m.react === 'function') await m.react('🎨');
    const result = await generateTextImage(prompt);
    await conn.sendMessage(m.chat, {
      image: result.buffer,
      mimetype: result.mime,
      caption: `🎨 *AI Image*\n*Prompt:* ${prompt}\n*Provider:* ${result.provider}`
    }, { quoted: m });
    if (typeof m.react === 'function') await m.react('✅');
  } catch (error) {
    console.error('[AI IMAGE]', error?.stack || error);
    try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
    await conn.sendMessage(m.chat, { text: `❌ Gagal membuat gambar.\n${String(error?.message || error).slice(0, 700)}` }, { quoted: m });
  }
};
handler.help = ['flux <prompt>', 'fluximg <prompt>'];
handler.tags = ['ai'];
handler.command = /^(flux|fluximg|flux-image)$/i;
handler.limit = true;
handler.register = true;
export default handler;
