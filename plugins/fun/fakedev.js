import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakedev":
{
    const parts = String(text || '').split('|').map(value => value.trim());
    const username = parts[0];
    if (!username) return replyV1(\`Contoh: \${prefix}fakedev Nama|Deskripsi developer\`);
    try {
        const image = xeryuuExtras.createMockupCard({ title: 'DEVELOPER PROFILE • FAN CARD', subtitle: \`Profil fiksi: \${username}\`, lines: [parts[1] || 'Profil konsep buatan pengguna', 'Tidak terhubung ke akun atau identitas resmi mana pun'], watermark: 'FAN-MADE • BUKAN PROFIL RESMI', accent: '#0ea5e9' });
        return conn.sendMessage(m.chat, { image, caption: '🧩 Kartu profil konsep. Bukan bukti identitas atau afiliasi resmi.' }, { quoted: m });
    } catch (error) { return replyV1(\`❌ Kartu developer gagal dibuat: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:fakedev",
  commands: ["fakedev"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
