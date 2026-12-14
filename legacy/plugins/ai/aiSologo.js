import { generateTextImage } from '../../../library/aiImageProviders.js';

const handler = async (m, { conn, text, args, usedPrefix, command }) => {
  const prompt = String(text || args?.join(' ') || '').trim();
  if (!prompt) return m.reply(`Contoh: ${usedPrefix || '.'}${command || 'sologo'} logo gaming bertema naga biru, bentuk sederhana, latar transparan`);
  const logoPrompt = `Professional logo design, clear silhouette, balanced composition, readable typography where applicable, brand identity. Brief: ${prompt}`;
  try {
    if (typeof m.react === 'function') await m.react('🎨');
    let result;
    try {
      result = await generateTextImage(logoPrompt, { providers: [
        { name: 'Nexray AI Sologo', buildUrl: prompt => `https://api.nexray.eu.cc/ai/sologo?prompt=${encodeURIComponent(prompt)}` }
      ] });
    } catch (primaryError) {
      console.warn('[SOLOGO] Provider logo utama gagal; mencoba fallback text-to-image:', primaryError?.message || primaryError);
      result = await generateTextImage(logoPrompt);
    }
    await conn.sendMessage(m.chat, {
      image: result.buffer,
      mimetype: result.mime,
      caption: `🪄 *AI Logo*\n*Prompt:* ${prompt}\n*Provider:* ${result.provider}`
    }, { quoted: m });
    if (typeof m.react === 'function') await m.react('✅');
  } catch (error) {
    console.error('[SOLOGO]', error?.stack || error);
    try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
    await m.reply(`❌ Logo gagal dibuat: ${String(error?.message || error).slice(0, 700)}`);
  }
};
handler.help = ['sologo <prompt>', 'ailogo <prompt>'];
handler.tags = ['ai'];
handler.command = /^(sologo|ailogo|bikinlogo)$/i;
handler.limit = true;
export default handler;
