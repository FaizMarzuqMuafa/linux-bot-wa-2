import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekfemboy":
{
    let name = pushname || 'Pengguna';
    try { if (m.mentionedJid?.[0]) name = await conn.getName(m.mentionedJid[0]) || name; } catch {}
    return replyV1(\`🌈 CEK FEMBOY — MODE HIBURAN\\n\\nTarget: \${String(name).replace(/[\\r\\n\`]/g, ' ').slice(0, 60)}\\n\\nIdentitas gender dan ekspresi seseorang tidak bisa ditentukan lewat foto, nama, atau nomor. Bot tidak memberikan skor/label identitas kepada orang lain. Kalau kamu menggunakan fitur ini untuk candaan, pastikan orang yang bersangkutan nyaman.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:cekfemboy",
  commands: ["cekfemboy"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
