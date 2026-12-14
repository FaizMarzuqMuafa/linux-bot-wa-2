import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "conves":
{
    if (!text) return replyV1('Format salah!\\nContoh: .conves 6281234567890 sebener nya aku suka kamu');

    let args = text.split(' ');
    let number = args.shift(); // ambil nomor
    let pesan = args.join(' '); // gabungkan sisanya sebagai pesan

    if (!number || !pesan) return replyV1('Format salah!\\nContoh: .conves 6281234567890 halo sayang');

    if (!number.endsWith('@s.whatsapp.net')) number = number + '@s.whatsapp.net';

    try {
        await conn.sendMessage(number, { text: pesan });
        await replyV1(\`Berhasil mengirim pesan ke \${number}\`);
    } catch (err) {
        await replyV1(\`Gagal mengirim pesan: \${err.message}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:conves",
  commands: ["conves"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
