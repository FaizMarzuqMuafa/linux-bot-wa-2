import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pegangtext":
{
    const inputText = String(text || (Array.isArray(args) ? args.join(' ') : '') || '').trim();
    if (!inputText) return replyV1('✍️ Contoh: ' + prefix + 'pegangtext Aku sedang belajar JavaScript.');
    try {
        const image = await xeryuuExtras.createNulisImage(inputText);
        return conn.sendMessage(m.chat, { image, caption: '✍️ Hasil tulisan tangan bergaya buku tulis Xeryuu 📖' }, { quoted: m });
    } catch (error) {
        const detail = String(error?.message || error || 'kesalahan tidak diketahui').slice(0, 160);
        console.error('[XERYUU NULIS ERROR]', detail);
        return replyV1('❌ Gagal membuat gambar tulisan. ' + detail);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:pegangtext",
  commands: ["pegangtext"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
