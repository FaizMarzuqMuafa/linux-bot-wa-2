let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim();
  if (!prompt) return m.reply(`Masukkan prompt!\nContoh: ${usedPrefix + command} buat musik lo-fi santai`);
  try { if (typeof m.react === 'function') await m.react('⏳'); } catch {}
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const endpoint = `https://omegatech-api.dixonomega.tech/api/ai/sonu3?action=full&prompt=${encodeURIComponent(prompt)}`;
    const response = await fetch(endpoint, { signal: controller.signal, headers: { Accept: 'application/json' } });
    const raw = await response.text();
    let json;
    try { json = JSON.parse(raw); } catch { throw new Error(`Provider Sonu3 mengembalikan data bukan JSON (HTTP ${response.status}).`); }
    if (!response.ok || !json?.success) throw new Error(json?.message || json?.error || `Provider Sonu3 gagal (HTTP ${response.status}).`);
    if (!json.url || !json.thumbnail) throw new Error('Provider Sonu3 tidak mengembalikan URL audio atau thumbnail.');
    const title = String(json.title || 'Sonu3 AI Music').slice(0, 160);
    const tags = String(json.tags || '-').slice(0, 300);
    const duration = String(json.duration ?? '-');
    const caption = `*SONU 3 AI MUSIC*\n\n*Title:* ${title}\n*Tags:* ${tags}\n*Duration:* ${duration} seconds\n*Source:* ${String(json.source || '-') }\n*Attribution:* ${String(json.attribution || '-') }\n\n*Lyrics:*\n${String(json.lyrics || 'Tidak tersedia').slice(0, 2500)}`;
    await conn.sendMessage(m.chat, { image: { url: json.thumbnail }, caption }, { quoted: m });
    await conn.sendMessage(m.chat, { audio: { url: json.url }, mimetype: 'audio/mpeg', fileName: `${title.replace(/[\\/:*?"<>|]/g, '_')}.mp3` }, { quoted: m });
    try { if (typeof m.react === 'function') await m.react('✨'); } catch {}
  } catch (error) {
    console.error('[SONU3 AI ERROR]', error?.stack || error);
    try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
    await m.reply(`❌ Sonu3 AI Music gagal membuat audio: ${String(error?.message || error).slice(0, 280)}`);
  } finally {
    clearTimeout(timer);
  }
};
handler.help = ['sonu3'];
handler.tags = ['ai'];
handler.command = /^(sonu3)$/i;
export default handler;
