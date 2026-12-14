import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakegcmock":
{
    const parts = String(text || '').split('|').map(value => value.trim());
    const groupName = parts[0];
    const count = parts[1];
    if (!groupName || !count || !/^\\d{1,6}$/.test(count)) return replyV1(\`Contoh: \${prefix}fakegcmock Nama grup|250\`);
    try {
        const image = xeryuuExtras.createMockupCard({ title: 'GROUP INFO • MOCKUP', subtitle: groupName, lines: [\`Jumlah anggota contoh: \${count}\`, 'Ini bukan tangkapan layar WhatsApp asli'], watermark: 'SIMULASI • BUKAN DATA GRUP NYATA', accent: '#22c55e' });
        return conn.sendMessage(m.chat, { image, caption: '🧩 Mockup ilustrasi. Data nama dan jumlah anggota berasal dari input, bukan hasil verifikasi WhatsApp.' }, { quoted: m });
    } catch (error) { return replyV1(\`❌ Mockup grup gagal: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:fakegcmock",
  commands: ["fakegcmock"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
