import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "caritempat":
{
    if (!text) return replyV1(\`🗺️ MAPS SEARCH\\n\\nContoh: \${prefix + command} Monas Jakarta\`);
    try {
        const results = await xeryuuExtras.searchPlace(text);
        if (!results.length) return replyV1('❌ Tempat tidak ditemukan. Coba kata kunci dan kota yang lebih spesifik.');
        const output = results.map((place, index) => {
            const mapUrl = \`https://maps.google.com/?q=\${place.latitude},\${place.longitude}\`;
            return \`\${index + 1}. \${place.name}\\nAlamat: \${place.address}\\nKoordinat: \${place.latitude}, \${place.longitude}\\nPeta: \${mapUrl}\`;
        }).join('\\n\\n');
        return replyV1(\`🗺️ HASIL PENCARIAN TEMPAT\\n\\n\${output}\\n\\nSumber koordinat: OpenStreetMap. Pastikan kembali lokasi sebelum berangkat.\`);
    } catch (error) {
        console.error('[MAPS SEARCH]', error?.message || error);
        return replyV1(\`❌ Maps sedang tidak bisa mencari tempat: \${String(error?.message || error).slice(0, 160)}\\nTautan pencarian umum: https://www.google.com/maps/search/?api=1&query=\${encodeURIComponent(text)}\`);
    }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:caritempat",
  commands: ["caritempat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
