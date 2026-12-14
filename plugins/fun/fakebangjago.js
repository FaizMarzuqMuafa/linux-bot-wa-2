import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakebangjago":
{
    const parts = String(text || '').split('|').map(value => value.trim());
    const who = parts[0] || pushname || 'Xeryuu User';
    const label = parts[1] || 'Mockup contoh';
    const note = parts[2] || 'Bukan bukti transaksi / prestasi asli';
    try {
        const image = xeryuuExtras.createMockupCard({ title: 'BANG JAGO • MOCKUP', subtitle: \`Nama: \${who}\`, lines: [\`Label: \${label}\`, note], watermark: 'SIMULASI • BUKAN BUKTI ASLI', accent: '#f59e0b' });
        return conn.sendMessage(m.chat, { image, caption: '🧩 Mockup hiburan. Bukan bukti transaksi, pembayaran, atau pencapaian yang terverifikasi.' }, { quoted: m });
    } catch (error) { return replyV1(\`❌ Mockup gagal dibuat: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:fakebangjago",
  commands: ["fakebangjago"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
