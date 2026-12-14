import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakewafat":
{
    const parts = String(text || '').split('|').map(value => value.trim());
    if (parts.length < 3 || !parts[0] || !/^\\d{4}$/.test(parts[1]) || !/^\\d{4}$/.test(parts[2])) {
        return replyV1(\`🕯️ FAKE WAFAT — MOCKUP SIMULASI\\n\\nFormat: \${prefix}fakewafat Nama|Tahun lahir|Tahun wafat\\nContoh: \${prefix}fakewafat Nama Contoh|2000|2026\\n\\nHasil diberi watermark simulasi dan tidak boleh digunakan untuk mengabarkan kematian seseorang sebagai fakta.\`);
    }
    try {
        const image = xeryuuExtras.createMockupCard({ title: 'MEMORIAL CARD • MOCKUP', subtitle: 'Desain simulasi / fiksi', lines: [\`Nama: \${parts[0]}\`, \`Tahun lahir: \${parts[1]}\`, \`Tahun wafat (simulasi): \${parts[2]}\`], watermark: 'SIMULASI • BUKAN BERITA NYATA', accent: '#64748b' });
        return conn.sendMessage(m.chat, { image, caption: '⚠️ Gambar ini adalah mockup fiksi dengan watermark. Jangan sebarkan sebagai kabar kematian nyata.' }, { quoted: m });
    } catch (error) { return replyV1(\`❌ Mockup gagal: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:fakewafat",
  commands: ["fakewafat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
