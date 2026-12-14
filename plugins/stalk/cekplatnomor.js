import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekplatnomor":
{
    if (!text?.trim()) return replyV1(\`Contoh: \${prefix + command} B 1234 XYZ\`)
    const plate = indonesiaTools.parseIndonesianPlate(text)
    const details = [
        '🚘 *PEMERIKSAAN FORMAT PLAT*',
        '',
        \`Nomor: \${plate.normalized || '(kosong)'}\`,
        \`Format: \${plate.validFormat ? 'Terbaca secara umum' : 'Tidak dikenali'}\`,
        ...(plate.validFormat ? [\`Kode wilayah: \${plate.prefix}\`, \`Wilayah umum: \${plate.region || 'Tidak ada dalam data lokal'}\`] : []),
        '',
        plate.message,
        '',
        '⚠️ Fitur tanpa API ini hanya memeriksa pola tulisan dan pemetaan kode wilayah lokal. Fitur ini TIDAK memverifikasi registrasi kendaraan, pemilik, pajak, atau status hukum kendaraan.'
    ]
    await replyV1(details.join('\\n'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekplatnomor",
  commands: ["cekplatnomor"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
