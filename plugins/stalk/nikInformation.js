import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nik-information":
{
    if (!isAdmins)
        return replyV1("𝐒𝐎𝐑𝐑𝐘 𝐋𝐔 𝐉𝐄𝐋𝐄𝐊 𝐉𝐀𝐃𝐈 𝐆𝐀 𝐃𝐀𝐏𝐄𝐓 𝐀𝐊𝐒𝐄𝐒");

    if (!q)
        return replyV1(
            "📌 Masukkan NIK target!\\n\\nContoh:\\n.nik-perse 3202285909840005"
        );

    const nik = q.trim();

    try {
        await replyV1("🔍 Sedang Mencari Data Dari NIK Tersebut");

        const res = await fetch("https://api.siputzx.my.id/api/tools/nik-checker", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nik })
        });

        const json = await res.json();

        if (!json.status || !json.data?.data) {
            return replyV1("❌ NIK tidak valid atau data tidak ditemukan.");
        }

        const d = json.data.data;
        const coord = d.koordinat || {};

        const hasil = \`
📑 𝐃𝐀𝐓𝐀

• NIK: \${json.data.nik || nik}
• Nama: \${d.nama || "-"}
• Jenis Kelamin: \${d.kelamin || "-"}
• Tempat Lahir: \${d.tempat_lahir || "-"}
• Usia: \${d.usia || "-"}
• Zodiak: \${d.zodiak || "-"}
• Ultah Mendatang: \${d.ultah_mendatang || "-"}
• Pasaran: \${d.pasaran || "-"}

🏠 *Alamat*
• Provinsi: \${d.provinsi || "-"}
• Kabupaten: \${d.kabupaten || "-"}
• Kecamatan: \${d.kecamatan || "-"}
• Kelurahan: \${d.kelurahan || "-"}
• TPS: \${d.tps || "-"}
• Detail: \${d.alamat || "-"}

📍 *Koordinat*
• Latitude: \${coord.lat || "-"}
• Longitude: \${coord.lon || "-"}
\${coord.lat && coord.lon
    ? \`• Maps: https://www.google.com/maps/search/?api=1&query=\${coord.lat},\${coord.lon}\`
    : ""}

        \`.trim();

        await replyV1(hasil);

    } catch (err) {
        console.error("NIK PERSE ERROR:", err);
        await replyV1("❌ Gagal memproses NIK");
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:nik-information",
  commands: ["nik-information"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
