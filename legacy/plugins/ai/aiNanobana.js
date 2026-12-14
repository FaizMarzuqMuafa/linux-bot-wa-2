import fs from 'node:fs';
import path from 'node:path';
import axios from 'axios';
import FormData from 'form-data';

async function uploadImage(filePath) {
  const form = new FormData();
  form.append('files[]', fs.createReadStream(filePath));
  const { data } = await axios.post('https://uguu.se/upload', form, {
    headers: form.getHeaders(), timeout: 30000
  });
  const url = data?.files?.[0]?.url;
  if (!url) throw new Error('Layanan upload gambar tidak mengembalikan URL.');
  return url;
}

const handler = async (m, { conn, text, usedPrefix, command }) => {
  const prompt = String(text || '').trim();
  const quoted = m.quoted ? await m.getQuotedObj() : m;
  if (quoted.mtype !== 'imageMessage') return m.reply(`Reply gambar lalu ketik ${usedPrefix || '.'}${command || 'nanobanana'} ubah jadi tersenyum.`);
  if (!prompt) return m.reply(`Contoh: reply gambar lalu ketik ${usedPrefix || '.'}${command || 'nanobanana'} ubah jadi tersenyum.`);
  const tmp = path.join(process.cwd(), `nanobanana_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`);
  try { if (typeof m.react === 'function') await m.react('⏳'); } catch {}
  try {
    const media = await quoted.download();
    if (!Buffer.isBuffer(media) || !media.length) throw new Error('Gambar tidak berhasil diunduh. Kirim ulang sebagai gambar biasa.');
    fs.writeFileSync(tmp, media);
    const imageUrl = await uploadImage(tmp);
    const base = String(globalThis.APIs?.faa || process.env.XERYUU_API_FAA || 'https://api-faa.my.id').replace(/\/+$/, '');
    const response = await fetch(`${base}/faa/nano-banana?url=${encodeURIComponent(imageUrl)}&prompt=${encodeURIComponent(prompt)}`, { signal: AbortSignal.timeout(90000) });
    if (!response.ok) throw new Error(`Provider Nano Banana gagal (HTTP ${response.status}).`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.length) throw new Error('Provider Nano Banana mengembalikan gambar kosong.');
    await conn.sendMessage(m.chat, { image: buffer, mimetype: 'image/png', caption: '✅ Edit gambar selesai.' }, { quoted: m });
    try { if (typeof m.react === 'function') await m.react('✅'); } catch {}
  } catch (error) {
    console.error('[NANOBANANA ERROR]', error?.stack || error);
    try { if (typeof m.react === 'function') await m.react('❌'); } catch {}
    await m.reply(`❌ Nano Banana gagal memproses gambar: ${String(error?.message || error).slice(0, 260)}`);
  } finally {
    try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch {}
  }
};

handler.help = ['editimage', 'nanobanana'];
handler.tags = ['ai'];
handler.command = /^(editimage|nanobanana)$/i;
handler.limit = true;
export default handler;
