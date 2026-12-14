import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jarak":
if (!text.includes(',')) return replyV1('Format salah! Gunakan: jarak [kota asal],[kota tujuan]\\nContoh: jarak bekasi,madiun');
let [from, to] = text.split(',').map(v => v.trim());
let biyumaunyepong = \`https://api.vreden.my.id/api/tools/jarak?from=\${encodeURIComponent(from)}&to=\${encodeURIComponent(to)}\`;
try {
 let response = await fetch(biyumaunyepong);
 let data = await response.json();
 if (data.status !== 200) return replyV1('Gagal mendapatkan data jarak! Pastikan kota yang dimasukkan benar.');
 let result = data.result;
 let msg = \`📍 *Informasi Jarak* 📍

🚗 *Dari:* \${result.asal.alamat}
📍 *Ke:* \${result.tujuan.alamat}
📏 *Jarak:* \${result.detail.split('menempuh jarak ')[1].split(',')[0]}
⏳ *Estimasi Waktu:* \${result.detail.split('estimasi waktu ')[1]}
⛽ *Estimasi BBM:* \${result.estimasi_biaya_bbm.total_liter} liter (~\${result.estimasi_biaya_bbm.total_biaya})

🗺️ *Peta:* \${result.peta_statis}

📍 *Rute Perjalanan:*
\${result.arah_penunjuk_jalan.map(step => \`🚘 \${step.instruksi} (\${step.jarak})\`).join('\\n')}\`;
 await replyV1(msg);
 } catch (e) {
 console.error(e);
 await replyV1('Terjadi kesalahan saat mengambil data!');
 }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jarak",
  commands: ["jarak"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
