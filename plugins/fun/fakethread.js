import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakethread":
{
    const parts = String(text || '').split('|').map(value => value.trim());
    if (parts.length < 2 || !parts[0] || !parts[1]) return replyV1(\`Contoh: \${prefix}fakethread username|Teks post|100\`);
    try {
        const image = xeryuuExtras.createMockupCard({ title: 'THREADS POST • MOCKUP', subtitle: \`@\${parts[0]}\`, lines: [parts[1], \`Likes contoh: \${parts[2] || '0'}\`], watermark: 'SIMULASI • BUKAN POST ASLI', accent: '#111827' });
        return conn.sendMessage(m.chat, { image, caption: '🧩 Mockup feed fiksi; bukan unggahan atau statistik akun sebenarnya.' }, { quoted: m });
    } catch (error) { return replyV1(\`❌ Mockup Threads gagal dibuat: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:fakethread",
  commands: ["fakethread"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
