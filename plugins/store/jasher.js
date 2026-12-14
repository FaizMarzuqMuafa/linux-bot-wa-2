import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasher":
{
    return replyV1(
        '\`🛠️ 乂 𝐣 𝐚 𝐬 𝐡 𝐞 𝐫 - 𝐦 𝐞 𝐧 𝐮 乂\`\\n' +
        \` ⪩ *\${prefix}addid*\\n\` +
        \` ⪩ *\${prefix}delid*\\n\` +
        \` ⪩ *\${prefix}listid*\\n\` +
        \` ⪩ *\${prefix}addhyd (Own JS)*\\n\` +
        \` ⪩ *\${prefix}addalya (PT JS)*\\n\` +
        \` ⪩ *\${prefix}jpmch*\\n\\n\` +
        \`Catatan: \${prefix}addhyd dan \${prefix}addalya tercantum di menu Xeryuu, tetapi handler fungsionalnya tidak ditemukan pada source yang dikirim; perintah itu belum menjalankan tindakan. Daftar tujuan menggunakan nama chat/anggota jika dapat diambil, bukan ID mentah.\`
    );
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasher",
  commands: ["jasher"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
