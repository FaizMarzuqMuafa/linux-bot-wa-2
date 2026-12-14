import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "searchnumber":
{
    const number = String(text || '').replace(/[+() .-]/g, '');
    if (!/^\\d{8,15}$/.test(number)) return replyV1(\`📞 FORMAT NOMOR\\n\\nContoh: \${prefix + command} 6281234567890\\nGunakan kode negara dan hanya satu nomor setiap permintaan.\`);
    return replyV1(
        \`📞 TAUTAN WHATSAPP\\n\\n\` +
        \`Nomor yang dimasukkan: +\${number}\\n\` +
        \`Buka chat: https://wa.me/\${number}\\n\\n\` +
        \`Untuk menjaga privasi, fitur ini tidak melakukan pemindaian massal atau mengambil foto profil/status/About nomor tersebut.\`
    );
}
}`;

export default createLegacyCommandPlugin({
  name: "command:searchnumber",
  commands: ["searchnumber"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
