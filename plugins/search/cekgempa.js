import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekgempa":
{
    await replyV1("Memproses pencarian");

    try {
        const response = await fetch("https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json");
        const data = await response.json();

        if (!data || !data.Infogempa || !data.Infogempa.gempa) {
            return replyV1("Gagal mendapatkan data gempa dari BMKG.");
        }

        const gempa = data.Infogempa.gempa;

        let caption = \`📈 INFO GEMPA TERKINI\\n\\n\`;
        caption += \`*Tanggal:* \${gempa.Tanggal}\\n\`;
        caption += \`*Waktu:* \${gempa.Jam}\\n\`;
        caption += \`*Magnitudo:* \${gempa.Magnitude}\\n\`;
        caption += \`*Kedalaman:* \${gempa.Kedalaman}\\n\`;
        caption += \`*Lokasi:* \${gempa.Wilayah}\\n\`;
        caption += \`*Koordinat:* \${gempa.Lintang} \${gempa.Bujur}\\n\`;
        caption += \`*Potensi:* \${gempa.Potensi}\\n\`;
        caption += \`*Dirasakan:* \${gempa.Dirasakan}\\n\\n\`;
        caption += \`Sumber: BMKG (https://www.bmkg.go.id/)\`;

        if (gempa.Shakemap) {
            const shakemapUrl = \`https://data.bmkg.go.id/DataMKG/TEWS/\${gempa.Shakemap}\`;
            await conn.sendMessage(m.chat, {
                image: { url: shakemapUrl },
                caption: caption
            }, { quoted: m });
        } else {
            conn.sendMessage(m.chat, { text: caption }, { quoted: m });
        }
    } catch (error) {
        console.log(error);
        await replyV1("Terjadi kesalahan saat mengambil data gempa.");
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekgempa",
  commands: ["cekgempa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
